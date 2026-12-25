import { NextResponse } from "next/server";
import { StorePaymentStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth/session";
import { createStoreOrder } from "@/lib/store-orders";
import { prisma } from "@/lib/prisma";
import { buildCompletedOrderEmail, emailService } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const transactionId = String(body.transactionId ?? "").trim();
    const user = await getCurrentUser();
    const customerEmail = String(body.email ?? user?.email ?? "").trim();
    let effectiveUserId = user?.id ?? null;
    let customerName = String(body.customerName ?? user?.name ?? "").trim();

    if (!transactionId) {
      return NextResponse.json(
        { error: "Tebex Transaction / Order ID is required" },
        { status: 400 }
      );
    }

    if (!customerEmail) {
      return NextResponse.json(
        { error: "Customer email is required" },
        { status: 400 }
      );
    }

    // Check if transaction ID was already used
    const existingPayment = await prisma.storePayment.findFirst({
      where: { transactionId },
      include: {
        order: {
          include: {
            items: true,
            invoice: true,
          },
        },
      },
    });

    if (existingPayment?.order) {
      const order = existingPayment.order;
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
      const invoiceUrl = order.invoice
        ? `${appUrl}/invoice/${order.invoice.accessToken}`
        : null;

      return NextResponse.json({
        success: true,
        alreadyProcessed: true,
        orderId: order.orderNumber,
        invoiceId: order.invoiceId,
        invoiceUrl,
        deliverables: order.items.flatMap((i) =>
          Array.isArray(i.deliverables) ? i.deliverables : []
        ),
      });
    }

    if (!effectiveUserId && customerEmail) {
      const existingUser = await prisma.user.findUnique({
        where: { email: customerEmail.toLowerCase() },
        select: { id: true, name: true },
      });
      if (existingUser) {
        effectiveUserId = existingUser.id;
        if (!customerName) customerName = existingUser.name;
      }
    }
    if (!customerName) {
      customerName = customerEmail.split("@")[0] || "Customer";
    }

    const items = Array.isArray(body.items) ? body.items : [];
    if (!items.length) {
      return NextResponse.json(
        { error: "No products in cart" },
        { status: 400 }
      );
    }

    // Create and fulfill store order
    const order = await createStoreOrder({
      userId: effectiveUserId,
      customerName,
      customerEmail,
      items: items.map((item: { productId?: unknown; quantity?: unknown }) => ({
        productId: String(item.productId ?? ""),
        quantity: Number(item.quantity ?? 1),
      })),
      paymentMethod: "tebex",
      paymentStatus: StorePaymentStatus.PAID,
      transactionId,
      currency: "BDT",
      discount: Number(body.discount ?? 0),
      deferFulfillment: false,
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
    const invoice = await prisma.storeInvoice.findUnique({
      where: { orderId: order.id },
      select: { accessToken: true },
    });
    const invoiceUrl = invoice ? `${appUrl}/invoice/${invoice.accessToken}` : null;

    if (invoiceUrl) {
      const completedEmail = buildCompletedOrderEmail({
        orderNumber: order.orderNumber,
        invoiceId: order.invoiceId,
        customerName: order.customer.name,
        paymentMethod: "Tebex Checkout",
        total: order.total,
        currency: order.currency,
        invoiceUrl,
        items: order.items,
      });
      await emailService.sendEmail({ to: customerEmail, ...completedEmail });
    }

    // Award XP & notify Discord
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
      console.error("[Tebex Verify API] Discord notify error:", e);
    }

    return NextResponse.json({
      success: true,
      orderId: order.orderNumber,
      invoiceId: order.invoiceId,
      invoiceUrl,
      deliverables: order.items.flatMap((i) =>
        Array.isArray(i.deliverables) ? i.deliverables : []
      ),
      productId: order.items[0]?.productId ?? null,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Verification error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

