import { NextResponse } from "next/server";
import { StorePaymentStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth/session";
import { createStoreOrder } from "@/lib/store-orders";
import { createTebexCheckout, isTebexConfigured } from "@/lib/tebex";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    if (
      process.env.ENABLE_TEBEX !== "true" &&
      process.env.NEXT_PUBLIC_ENABLE_TEBEX !== "true"
    ) {
      return NextResponse.json(
        { error: "Tebex payments are currently disabled." },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const user = await getCurrentUser();
    const customerEmail = String(body.email ?? user?.email ?? "").trim();
    let effectiveUserId = user?.id ?? null;
    let customerName = String(body.customerName ?? user?.name ?? "").trim();

    if (!customerEmail) {
      return NextResponse.json(
        { error: "Customer email is required" },
        { status: 400 }
      );
    }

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

    const items = Array.isArray(body.items) ? body.items : [];
    if (!items.length) {
      return NextResponse.json(
        { error: "At least one item is required for checkout" },
        { status: 400 }
      );
    }

    const configured = isTebexConfigured();
    const isDirectAutoPay = !configured || body.testMode === true;

    // Create the order
    const order = await createStoreOrder({
      userId: effectiveUserId,
      customerName,
      customerEmail,
      items: items.map((item: { productId?: unknown; quantity?: unknown }) => ({
        productId: String(item.productId ?? ""),
        quantity: Number(item.quantity ?? 1),
      })),
      paymentMethod: "tebex",
      paymentStatus: isDirectAutoPay ? StorePaymentStatus.PAID : StorePaymentStatus.PENDING,
      transactionId: `tbx_${crypto.randomUUID()}`,
      currency: "BDT",
      discount: Number(body.discount ?? 0),
      deferFulfillment: !isDirectAutoPay,
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
    const returnUrl = `${appUrl}/checkout?payment=tebex_success&orderNumber=${encodeURIComponent(order.orderNumber)}`;
    const cancelUrl = `${appUrl}/checkout?payment=cancelled&orderNumber=${encodeURIComponent(order.orderNumber)}`;

    if (isDirectAutoPay) {
      // Auto-fulfill order deliverables
      const invoice = await prisma.storeInvoice.findUnique({
        where: { orderId: order.id },
        select: { accessToken: true },
      });
      const invoiceUrl = invoice ? `${appUrl}/invoice/${invoice.accessToken}` : null;

      return NextResponse.json({
        success: true,
        orderId: order.orderNumber,
        invoiceId: order.invoiceId,
        invoiceUrl,
        deliverables: order.items.flatMap((i) => (Array.isArray(i.deliverables) ? i.deliverables : [])),
        productId: order.items[0]?.productId ?? null,
        isDirectAutoPay: true,
        message: "Payment processed via Tebex",
      });
    }

    // Call Tebex Checkout / Headless API
    const tebexResult = await createTebexCheckout({
      orderId: order.orderNumber,
      email: customerEmail,
      amount: order.total,
      currency: "BDT",
      items: order.items.map((i) => ({
        productId: i.productId,
        productName: i.productName,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
      returnUrl,
      cancelUrl,
    });

    if (!tebexResult.success || !tebexResult.url) {
      return NextResponse.json(
        {
          error: tebexResult.error || "Unable to initialize Tebex checkout session.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      url: tebexResult.url,
      orderId: order.orderNumber,
      invoiceId: order.invoiceId,
      isMock: tebexResult.isMock,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Tebex checkout error";
    console.error("[Tebex Checkout API Error]:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

