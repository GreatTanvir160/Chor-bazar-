import { NextResponse } from "next/server";
import { StorePaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { fulfillStoreOrder } from "@/lib/store-orders";
import { buildCompletedOrderEmail, emailService } from "@/lib/email";

export async function GET(request: Request) {
  const apiKey = process.env.NOWPAYMENTS_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Provider is not configured" }, { status: 503 });
  const providerPaymentId = new URL(request.url).searchParams.get("paymentId");
  if (!providerPaymentId) return NextResponse.json({ error: "Payment id is required" }, { status: 400 });
  const payment = await prisma.storePayment.findUnique({ where: { providerPaymentId }, include: { order: true } });
  if (!payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });

  const response = await fetch(`https://api.nowpayments.io/v1/payment/${encodeURIComponent(providerPaymentId)}`, { headers: { "x-api-key": apiKey } });
  const provider = await response.json().catch(() => null);
  if (!response.ok) return NextResponse.json({ error: provider?.message || "Provider status unavailable" }, { status: 502 });

  const received = Number(provider.actually_paid ?? 0);
  const confirmations = Number(provider.confirmations ?? 0);
  const expected = payment.expectedAmountLtc ?? 0;
  const required = Math.max(1, Number(process.env.LTC_REQUIRED_CONFIRMATIONS ?? 3));
  const status = received > 0 && received < expected ? StorePaymentStatus.UNDERPAID : received > expected ? StorePaymentStatus.OVERPAID : provider.payment_status === "finished" && confirmations >= required ? StorePaymentStatus.PAID : received > 0 ? StorePaymentStatus.CONFIRMING : provider.payment_status === "expired" ? StorePaymentStatus.EXPIRED : StorePaymentStatus.PENDING;

  await prisma.storePayment.update({ where: { id: payment.id }, data: { transactionId: provider.payin_hash ?? payment.transactionId, receivedAmountLtc: received || payment.receivedAmountLtc, confirmations, status, detectedAt: received > 0 ? payment.detectedAt ?? new Date() : payment.detectedAt, confirmedAt: status === StorePaymentStatus.PAID ? payment.confirmedAt ?? new Date() : payment.confirmedAt } });
  if (status === StorePaymentStatus.PAID && payment.order.status !== "PROCESSING" && payment.order.status !== "COMPLETED") {
    await fulfillStoreOrder(payment.orderId, payment.id, status);
    const completedOrder = await prisma.storeOrder.findUnique({ where: { id: payment.orderId }, include: { customer: true, items: true, payments: { orderBy: { createdAt: "desc" }, take: 1 }, invoice: true } });
    if (completedOrder?.invoice) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
      const completedEmail = buildCompletedOrderEmail({ orderNumber: completedOrder.orderNumber, invoiceId: completedOrder.invoiceId, customerName: completedOrder.customer.name, paymentMethod: completedOrder.payments[0]?.method || "Payment", total: completedOrder.total, currency: completedOrder.currency, invoiceUrl: `${appUrl}/invoice/${completedOrder.invoice.accessToken}`, items: completedOrder.items });
      await emailService.sendEmail({ to: completedOrder.customer.email, ...completedEmail });
    }

    // Award XP and notify Discord
    try {
      const { awardOrderXP } = await import("@/lib/xp");
      const { notifyPurchaseCompleted, notifyLevelUp } = await import("@/lib/discord/notify");

      const xpResult = await awardOrderXP(payment.orderId);
      if (xpResult.success && xpResult.leveledUp && xpResult.newLevel && completedOrder) {
        await notifyLevelUp({
          customerId: completedOrder.customer.id,
          customerName: completedOrder.customer.name,
          newLevel: xpResult.newLevel,
          totalXp: xpResult.newXp || 0,
          xpEarned: xpResult.xpAwarded || 0,
        });
      }
      await notifyPurchaseCompleted(payment.orderId);
    } catch (e) {
      console.error("[NOWPayments Status] XP or Discord notify error:", e);
    }
  }
  return NextResponse.json({ status, receivedAmountLtc: received, confirmations, requiredConfirmations: required });
}
