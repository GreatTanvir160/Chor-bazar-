import { createHmac, timingSafeEqual } from "node:crypto";

export interface TebexCheckoutOptions {
  orderId: string;
  email: string;
  amount: number;
  currency?: string;
  items?: Array<{ productId: string; productName?: string; quantity: number; unitPrice?: number }>;
  returnUrl: string;
  cancelUrl: string;
}

export interface TebexCheckoutResult {
  success: boolean;
  url?: string;
  ident?: string;
  isMock?: boolean;
  error?: string;
}

export function isTebexConfigured(): boolean {
  return Boolean(
    process.env.TEBEX_SECRET_KEY ||
    process.env.TEBEX_PUBLIC_TOKEN ||
    process.env.TEBEX_STORE_URL ||
    process.env.NEXT_PUBLIC_TEBEX_STORE_URL
  );
}

export function getTebexStoreUrl(): string | null {
  return (
    process.env.TEBEX_STORE_URL ||
    process.env.NEXT_PUBLIC_TEBEX_STORE_URL ||
    null
  );
}

/**
 * Creates a Tebex checkout session via Headless API or Checkout API
 */
export async function createTebexCheckout(
  options: TebexCheckoutOptions
): Promise<TebexCheckoutResult> {
  const secretKey = process.env.TEBEX_SECRET_KEY;
  const publicToken = process.env.TEBEX_PUBLIC_TOKEN;
  const storeUrl = getTebexStoreUrl();

  // 1. Try Tebex Checkout API with Secret Key
  if (secretKey) {
    try {
      const response = await fetch("https://checkout.tebex.io/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${secretKey}`,
        },
        body: JSON.stringify({
          basket: {
            email: options.email,
            return_url: options.returnUrl,
            cancel_url: options.cancelUrl,
            custom: {
              orderId: options.orderId,
            },
          },
          items: (options.items || []).map((item) => ({
            name: item.productName || item.productId,
            quantity: item.quantity,
            price: Number(item.unitPrice || options.amount),
          })),
        }),
      });

      const data = await response.json().catch(() => null);
      if (response.ok && data?.checkout_url) {
        return { success: true, url: data.checkout_url, ident: data.ident };
      }
    } catch (err) {
      console.error("[Tebex API] Secret key checkout error:", err);
    }
  }

  // 2. Try Tebex Headless API with Public Token
  if (publicToken) {
    try {
      const basketRes = await fetch(
        `https://headless.tebex.io/api/accounts/${publicToken}/baskets`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            return_url: options.returnUrl,
            complete_url: options.returnUrl,
            cancel_url: options.cancelUrl,
            custom: {
              orderId: options.orderId,
              customerEmail: options.email,
            },
          }),
        }
      );

      const basketData = await basketRes.json().catch(() => null);
      const checkoutLink = basketData?.data?.links?.checkout;
      if (basketRes.ok && checkoutLink) {
        return {
          success: true,
          url: checkoutLink,
          ident: basketData?.data?.ident,
        };
      }
    } catch (err) {
      console.error("[Tebex API] Headless basket creation error:", err);
    }
  }

  // 3. Fallback to direct Webstore URL if configured
  if (storeUrl) {
    const formattedUrl = new URL(storeUrl);
    formattedUrl.searchParams.set("order", options.orderId);
    formattedUrl.searchParams.set("email", options.email);
    return {
      success: true,
      url: formattedUrl.toString(),
      isMock: false,
    };
  }

  // 4. Return mock/ready flag if credentials pending
  return {
    success: true,
    url: `${options.returnUrl}?mock_tebex=true&order=${options.orderId}`,
    isMock: true,
  };
}

/**
 * Validates Tebex Webhook HMAC signature
 */
export function verifyTebexWebhook(
  rawBody: string,
  signature: string | null
): boolean {
  const secret = process.env.TEBEX_WEBHOOK_SECRET;
  if (!secret) {
    // If webhook secret not configured yet, log warning and allow
    console.warn("[Tebex Webhook] TEBEX_WEBHOOK_SECRET is not configured; skipping signature verification");
    return true;
  }

  if (!signature) return false;

  try {
    const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
    const sigBuffer = Buffer.from(signature, "utf8");
    const expBuffer = Buffer.from(expected, "utf8");
    return (
      sigBuffer.length === expBuffer.length &&
      timingSafeEqual(sigBuffer, expBuffer)
    );
  } catch (err) {
    console.error("[Tebex Webhook] Signature verification failed:", err);
    return false;
  }
}

