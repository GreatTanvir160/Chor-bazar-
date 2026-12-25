import { NextResponse } from "next/server";
import { StorePaymentStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { createStoreOrder } from "@/lib/store-orders";
import { brandedEmail, emailService } from "@/lib/email";

const NOWPAYMENTS_URL = "https://api.nowpayments.io/v1/payment";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.NOWPAYMENTS_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "Litecoin provider is not configured." }, { status: 503 });
    const body = await request.json();
    const user = await getCurrentUser();
    const email = String(body.email ?? user?.email ?? "").trim();
    const items = Array.isArray(body.items) ? body.items : [];
    const order = await createStoreOrder({
      userId: user?.id ?? null,
      customerName: String(body.customerName ?? user?.name ?? email.split("@")[0] ?? "Customer"),
      customerEmail: email,
      items: items.map((item: { productId?: unknown; quantity?: unknown }) => ({ productId: String(item.productId ?? ""), quantity: Number(item.quantity ?? 0) })),
      paymentMethod: "ltc",
      paymentStatus: StorePaymentStatus.PENDING,
      currency: "BDT",
      discount: Number(body.discount ?? 0),
      deferFulfillment: true,
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
    const providerResponse = await fetch(NOWPAYMENTS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": apiKey },
      body: JSON.stringify({
        price_amount: order.total,
        price_currency: order.currency.toLowerCase(),
        pay_currency: "ltc",
        ipn_callback_url: `${appUrl}/api/payments/nowpayments/ipn`,
        order_id: order.id,
        order_description: `CHOR BAZARplace ${order.invoiceId}`,
      }),
    });
    const provider = await providerResponse.json().catch(() => null);
    if (!providerResponse.ok || !provider?.payment_id || !provider?.pay_amount) {
      await prisma.storeOrder.update({ where: { id: order.id }, data: { status: "CANCELLED" } });
      return NextResponse.json({ error: provider?.message || "Litecoin payment could not be created." }, { status: 502 });
    }

    const payment = await prisma.storePayment.update({
      where: { id: order.payments[0].id },
      data: {
        provider: "nowpayments",
        providerPaymentId: String(provider.payment_id),
        expectedAmountLtc: Number(provider.pay_amount),
        paymentAddress: provider.pay_address ? String(provider.pay_address) : null,
        paymentUrl: provider.invoice_url ? String(provider.invoice_url) : null,
        expiresAt: provider.expiration_estimate ? new Date(provider.expiration_estimate) : null,
      },
    });
    if (!order.invoice) throw new Error("Invoice was not created for this order");
    const invoiceUrl = `${appUrl}/invoice/${order.invoice.accessToken}`;
    await emailService.sendEmail({
      to: email,
      subject: `Your CHOR BAZARplace invoice ${order.invoiceId}`,
      text: `Your order ${order.orderNumber} has been created. View your invoice, payment status, order details, delivered keys, and review access here:\n\n${invoiceUrl}`,
      html: brandedEmail({
        eyebrow: "Payment awaiting confirmation",
        title: "Your order has been created",
        body: `<p style="margin:0;">Order <strong style="color:#f5f5f5;">${order.orderNumber}</strong> is being monitored. Use your invoice page to check payment status and return to your order whenever you need it.</p>`,
        action: { label: "Open invoice", url: invoiceUrl },
      }),
    });

    return NextResponse.json({
      orderId: order.orderNumber,
      invoiceId: order.invoiceId,
      paymentId: payment.id,
      providerPaymentId: payment.providerPaymentId,
      amountLtc: payment.expectedAmountLtc,
      address: payment.paymentAddress,
      paymentUrl: payment.paymentUrl,
      status: payment.status,
      invoiceUrl,
    }, { status: 201 });
  } catch (error) {
    console.error("LTC payment creation failed:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create Litecoin payment" }, { status: 400 });
  }
}
