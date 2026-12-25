import { NextResponse } from "next/server";
import { StoreOrderStatus, StorePaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { fulfillStoreOrder } from "@/lib/store-orders";
import { buildCompletedOrderEmail, emailService } from "@/lib/email";
import { verifyTebexWebhook } from "@/lib/tebex";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature =
      request.headers.get("x-bc-signature") ||
      request.headers.get("tebex-webhook-signature");

    if (!verifyTebexWebhook(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid Tebex signature" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody || "{}");

    // 1. Tebex Webhook Handshake Validation
    // When adding a webhook in Tebex Creator/Merchant Dashboard, Tebex sends a validation test:
    if (payload?.type === "validation.webhook" && payload?.id) {
      return NextResponse.json({ id: payload.id }, { status: 200 });
    }

    // 2. Payment Completed Event
    const eventType = String(payload?.type || payload?.event || "").toLowerCase();
    if (eventType.includes("payment.completed") || eventType.includes("order.completed")) {
      const subject = payload.subject || payload.data || {};
      const orderNumber =
        subject.custom?.orderId ||
        subject.custom?.order_id ||
        subject.custom?.orderNumber ||
        subject.order_id ||
        null;
      const transactionId =
        subject.transaction_id ||
        subject.id ||
        payload.id ||
        `tbx_${Date.now()}`;

      let order = null;
      if (orderNumber) {
        order = await prisma.storeOrder.findUnique({
          where: { orderNumber },
          include: {
            customer: true,
            items: true,
            payments: { orderBy: { createdAt: "desc" }, take: 1 },
            invoice: true,
          },
        });
      }

      // If not found by orderNumber, search by payment transactionId
      if (!order && transactionId) {
        const paymentRecord = await prisma.storePayment.findFirst({
          where: { transactionId: String(transactionId) },
          include: {
            order: {
              include: {
                customer: true,
                items: true,
                payments: { orderBy: { createdAt: "desc" }, take: 1 },
                invoice: true,
              },
            },
          },
        });
        if (paymentRecord?.order) {
          order = paymentRecord.order;
        }
      }

      if (!order) {
        console.warn("[Tebex Webhook] Order not found for subject:", subject);
        return NextResponse.json({ ok: true, message: "Order not tracked yet" });
      }

      const latestPayment = order.payments[0];
      if (
        order.status !== StoreOrderStatus.COMPLETED &&
        order.status !== StoreOrderStatus.PROCESSING &&
        latestPayment
      ) {
        // Fulfill order & decrement stock/generate license keys
        await fulfillStoreOrder(order.id, latestPayment.id, StorePaymentStatus.PAID);

        // Update payment transaction id if needed
        await prisma.storePayment.update({
          where: { id: latestPayment.id },
          data: {
            transactionId: String(transactionId),
            status: StorePaymentStatus.PAID,
            confirmedAt: new Date(),
          },
        });

        // Send confirmation email
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
        if (order.invoice) {
          const completedEmail = buildCompletedOrderEmail({
            orderNumber: order.orderNumber,
            invoiceId: order.invoiceId,
            customerName: order.customer.name,
            paymentMethod: "Tebex Checkout",
            total: order.total,
            currency: order.currency,
            invoiceUrl: `${appUrl}/invoice/${order.invoice.accessToken}`,
            items: order.items,
          });
          await emailService.sendEmail({
            to: order.customer.email,
            ...completedEmail,
          });
        }

        // Award XP and notify Discord
        try {
          const { awardOrderXP } = await import("@/lib/xp");
          const { notifyPurchaseCompleted, notifyLevelUp } = await import(
            "@/lib/discord/notify"
          );

          const xpResult = await awardOrderXP(order.id);
          if (xpResult.success && xpResult.leveledUp && xpResult.newLevel) {
            await notifyLevelUp({
              customerId: order.customer.id,
              customerName: order.customer.name,
              newLevel: xpResult.newLevel,
              totalXp: xpResult.newXp || 0,
              xpEarned: xpResult.xpAwarded || 0,
            });
          }
          await notifyPurchaseCompleted(order.id);
        } catch (e) {
          console.error("[Tebex Webhook] XP / Discord notify error:", e);
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    console.error("[Tebex Webhook Error]:", err);
    return NextResponse.json({ error: "Internal webhook error" }, { status: 500 });
  }
}

