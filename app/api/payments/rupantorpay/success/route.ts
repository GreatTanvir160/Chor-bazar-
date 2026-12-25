import { NextResponse } from "next/server";

const VERIFY_URL = "https://payment.rupantorpay.com/api/payment/verify-payment";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const transactionId = url.searchParams.get("transactionId") || url.searchParams.get("transaction_id");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || url.origin;
  const apiKey = process.env.RUPANTORPAY_API_KEY;

  if (!apiKey || !transactionId) {
    return NextResponse.redirect(new URL("/checkout?payment=verification_failed", appUrl));
  }

  const response = await fetch(VERIFY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-API-KEY": apiKey },
    body: JSON.stringify({ transaction_id: transactionId }),
  });
  const result = await response.json().catch(() => null);
  const status = String(result?.status ?? "ERROR").toUpperCase();
  const redirectUrl = new URL("/checkout", appUrl);
  redirectUrl.searchParams.set("payment", status === "COMPLETED" ? "success" : "pending");
  redirectUrl.searchParams.set("transactionId", transactionId);
  return NextResponse.redirect(redirectUrl);
}
