import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { StoreOrderStatus, StorePaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { fulfillStoreOrder } from "@/lib/store-orders";
import { buildCompletedOrderEmail, emailService } from "@/lib/email";

function sortObject(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortObject);
  if (!value || typeof value !== "object") return value;
  return Object.keys(value as Record<string, unknown>).sort().reduce<Record<string, unknown>>((result, key) => {
    result[key] = sortObject((value as Record<string, unknown>)[key]);
    return result;
  }, {});
}

function validSignature(payload: unknown, signature: string | null, secret: string) {
  if (!signature) return false;
  const expected = createHmac("sha512", secret).update(JSON.stringify(sortObject(payload))).digest("hex");
  const actualBuffer = Buffer.from(signature, "utf8");
  const expectedBuffer = Buffer.from(expected, "utf8");
  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}

export async function POST(request: Request) {
  const secret = process.env.NOWPAYMENTS_IPN_SECRET;
  if (!secret) return NextResponse.json({ error: "IPN secret is not configured" }, { status: 503 });
  const payload = await request.json().catch(() => null);
  if (!payload || !validSignature(payload, request.headers.get("x-nowpayments-sig"), secret)) {
    return NextResponse.json({ error: "Invalid IPN signature" }, { status: 401 });
  }

  const providerPaymentId = String(payload.payment_id ?? "");
  if (!providerPaymentId) return NextResponse.json({ error: "Missing payment id" }, { status: 400 });
  const payment = await prisma.storePayment.findUnique({ where: { providerPaymentId }, include: { order: true } });
  if (!payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });

  const expected = payment.expectedAmountLtc ?? 0;
  const received = Number(payload.actually_paid ?? 0);
  const confirmations = Number(payload.confirmations ?? 0);
  const required = Math.max(1, Number(process.env.LTC_REQUIRED_CONFIRMATIONS ?? 3));
  const providerStatus = String(payload.payment_status ?? "").toLowerCase();
  const status = received > 0 && received < expected
    ? StorePaymentStatus.UNDERPAID
    : received > expected
      ? StorePaymentStatus.OVERPAID
      : providerStatus === "finished" && confirmations >= required
        ? StorePaymentStatus.PAID
        : received > 0
          ? StorePaymentStatus.CONFIRMING
          : providerStatus === "expired"
            ? StorePaymentStatus.EXPIRED
            : providerStatus === "failed"
              ? StorePaymentStatus.FAILED
              : StorePaymentStatus.PENDING;

  await prisma.storePayment.update({
    where: { id: payment.id },
    data: {
      transactionId: payload.payin_hash ? String(payload.payin_hash) : payment.transactionId,
      receivedAmountLtc: received || payment.receivedAmountLtc,
      confirmations,
      status,
      detectedAt: received > 0 ? payment.detectedAt ?? new Date() : payment.detectedAt,
      confirmedAt: status === StorePaymentStatus.PAID ? payment.confirmedAt ?? new Date() : payment.confirmedAt,
    },
  });

  if (status === StorePaymentStatus.PAID && payment.order.status !== StoreOrderStatus.PROCESSING && payment.order.status !== StoreOrderStatus.COMPLETED) {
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
      console.error("[NOWPayments IPN] XP or Discord notify error:", e);
    }
  }

  return NextResponse.json({ ok: true });
}
