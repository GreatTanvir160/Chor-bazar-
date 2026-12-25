import { NextResponse } from "next/server";

const RUPANTORPAY_CHECKOUT_URL = "https://payment.rupantorpay.com/api/payment/checkout";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const method = String(body?.method ?? "").toLowerCase();
  if (!["bkash", "nagad", "binance"].includes(method)) {
    return NextResponse.json(
      { error: "Only bKash, Nagad, and Binance use the RupantorPay gateway." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RUPANTORPAY_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "RupantorPay API key is not configured on the server." }, { status: 503 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
  const reference = `solar-${crypto.randomUUID()}`;
  const gatewayResponse = await fetch(RUPANTORPAY_CHECKOUT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": apiKey,
      "X-CLIENT": new URL(appUrl).host,
    },
    body: JSON.stringify({
      fullname: String(body?.fullname ?? "Customer"),
      email: String(body?.email ?? ""),
      amount: Number(body?.amount ?? 0).toFixed(2),
      success_url: `${appUrl}/api/payments/rupantorpay/success?reference=${encodeURIComponent(reference)}`,
      cancel_url: `${appUrl}/checkout?payment=cancelled&reference=${encodeURIComponent(reference)}`,
      webhook_url: `${appUrl}/api/payments/rupantorpay/webhook`,
      meta_data: { reference, method },
    }),
  });

  const result = await gatewayResponse.json().catch(() => null);
  if (!gatewayResponse.ok || !result?.payment_url) {
    return NextResponse.json({ error: result?.message || "RupantorPay could not create a payment session." }, { status: 502 });
  }

  return NextResponse.json({ url: result.payment_url, reference });
}
