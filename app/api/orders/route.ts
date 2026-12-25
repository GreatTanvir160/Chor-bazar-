import { NextResponse } from "next/server";
import { StorePaymentStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth/session";
import { createStoreOrder } from "@/lib/store-orders";
import { buildCompletedOrderEmail, emailService } from "@/lib/email";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = await getCurrentUser();
    const customerEmail = String(body.email ?? user?.email ?? "").trim();
    let effectiveUserId = user?.id ?? null;
    let customerName = String(body.customerName ?? user?.name ?? "").trim();

    if (!effectiveUserId && customerEmail) {
      const existingUser = await prisma.user.findUnique({
        where: { email: customerEmail.toLowerCase() },
        select: { id: true, name: true },
      });
      if (existingUser) {
        effectiveUserId = existingUser.id;
        if (!customerName) {
          customerName = existingUser.name;
        }
      }
    }
    if (!customerName) {
      customerName = customerEmail.split("@")[0] || "Customer";
    }

    const isCredit = body.paymentMethod === "balance" || body.paymentMethod === "credit";
    if (isCredit && !effectiveUserId) {
      return NextResponse.json(
        { error: "You must be logged in to your account to pay with store credit." },
        { status: 400 }
      );
    }

    const items = Array.isArray(body.items) ? body.items : [];

    const order = await createStoreOrder({
      userId: effectiveUserId,
      customerName,
      customerEmail,
      items: items.map((item: { productId?: unknown; quantity?: unknown }) => ({
        productId: String(item.productId ?? ""),
        quantity: Number(item.quantity ?? 0),
      })),
      paymentMethod: String(body.paymentMethod ?? "unknown"),
      paymentStatus: StorePaymentStatus.PAID,
      transactionId: isCredit ? `credit_${crypto.randomUUID()}` : `sim_${crypto.randomUUID()}`,
      currency: "BDT",
      discount: Number(body.discount ?? 0),
    });

    const invoice = await prisma.storeInvoice.findUnique({ where: { orderId: order.id }, select: { accessToken: true } });
    const invoiceUrl = invoice ? `${process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin}/invoice/${invoice.accessToken}` : null;
    if (invoiceUrl) {
      const completedEmail = buildCompletedOrderEmail({
        orderNumber: order.orderNumber,
        invoiceId: order.invoiceId,
        customerName: order.customer.name,
        paymentMethod: order.payments[0]?.method || "Payment",
        total: order.total,
        currency: order.currency,
        invoiceUrl,
        items: order.items,
      });
      await emailService.sendEmail({ to: customerEmail, ...completedEmail });
    }

    // Award XP and notify Discord if order completed
    if (order.status === "COMPLETED") {
      try {
        const { awardOrderXP } = await import("@/lib/xp");
        const { notifyPurchaseCompleted, notifyLevelUp } = await import("@/lib/discord/notify");

        const xpResult = await awardOrderXP(order.id);
        if (xpResult.success && xpResult.leveledUp && xpResult.newLevel) {
          await notifyLevelUp({
            customerId: order.customerId,
            customerName: order.customer.name,
            newLevel: xpResult.newLevel,
            totalXp: xpResult.newXp || 0,
            xpEarned: xpResult.xpAwarded || 0,
          });
        }
        await notifyPurchaseCompleted(order.id);
      } catch (e) {
        console.error("[Orders API] XP or Discord notify error:", e);
      }
    }

    return NextResponse.json({
      orderId: order.orderNumber,
      invoiceId: order.invoiceId,
      status: order.status,
      total: order.total,
      productId: order.items[0]?.productId ?? null,
      invoiceUrl,
      deliverables: order.items.flatMap((item) => Array.isArray(item.deliverables) ? item.deliverables : []),
    }, { status: 201 });
  } catch (error) {
    console.error("Order creation failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create order" },
      { status: 400 },
    );
  }
}
