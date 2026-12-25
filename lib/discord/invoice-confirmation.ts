import { StoreOrderStatus, StorePaymentStatus, StoreReplacementStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type InvoiceConfirmationResult =
  | { ok: true; invoice: InvoiceConfirmation }
  | { ok: false; code: "NOT_FOUND"; message: string };

export interface InvoiceProductItem {
  id: string;
  name: string;
  variant: string | null;
  quantity: number;
  amount: number;
  deliveryStatus: "DELIVERED" | "PENDING";
  deliverables: string[];
}

export interface ReplacementInfo {
  eligible: boolean;
  reason: string;
  replacementId?: string;
  replacementStatus?: StoreReplacementStatus;
}

export interface InvoiceConfirmation {
  invoiceId: string;
  orderNumber: string;
  customer: { id: string; name: string; email: string };
  products: InvoiceProductItem[];
  amount: number;
  currency: string;
  payment: { method: string; status: StorePaymentStatus; transactionId: string | null };
  orderStatus: StoreOrderStatus;
  purchaseDate: string;
  deliveryStatus: "DELIVERED" | "PENDING";
  replacement: ReplacementInfo;
}

export async function confirmInvoiceForDiscord(
  invoiceId: string,
  discordUserId: string
): Promise<InvoiceConfirmationResult> {
  const normalizedInvoiceId = invoiceId.trim().toUpperCase();
  const normalizedDiscordUserId = discordUserId.trim();
  if (!normalizedInvoiceId || !normalizedDiscordUserId) {
    return { ok: false, code: "NOT_FOUND", message: "Invoice not found." };
  }

  const invoice = await prisma.storeInvoice.findUnique({
    where: { invoiceId: normalizedInvoiceId },
    include: {
      order: {
        include: {
          customer: true,
          items: true,
          payments: { orderBy: { createdAt: "desc" }, take: 1 },
          replacements: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      },
    },
  });

  if (!invoice) return { ok: false, code: "NOT_FOUND", message: "Invoice not found." };

  const payment = invoice.order.payments[0];
  const products: InvoiceProductItem[] = invoice.order.items.map((item) => {
    const delivered =
      Array.isArray(item.deliverables) &&
      item.deliverables.some((value) => typeof value === "string" && value.trim().length > 0);
    return {
      id: item.id,
      name: item.productName,
      variant: item.variantName,
      quantity: item.quantity,
      amount: item.lineTotal,
      deliveryStatus: delivered ? ("DELIVERED" as const) : ("PENDING" as const),
      deliverables: Array.isArray(item.deliverables)
        ? item.deliverables.filter(
            (value): value is string => typeof value === "string" && value.trim().length > 0
          )
        : [],
    };
  });

  // Calculate replacement eligibility
  let replacement: ReplacementInfo = {
    eligible: false,
    reason: "Order is not completed.",
  };

  const existingReplacement = invoice.order.replacements[0];

  if (existingReplacement) {
    replacement = {
      eligible: false,
      reason: `Replacement already exists (${existingReplacement.status}).`,
      replacementId: existingReplacement.id,
      replacementStatus: existingReplacement.status,
    };
  } else if (invoice.order.status !== StoreOrderStatus.COMPLETED) {
    replacement = {
      eligible: false,
      reason: `Order status is ${invoice.order.status}, must be COMPLETED.`,
    };
  } else if (payment?.status !== StorePaymentStatus.PAID) {
    replacement = {
      eligible: false,
      reason: "Payment has not been marked as PAID.",
    };
  } else {
    const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
    const ageInMs = Date.now() - invoice.order.createdAt.getTime();
    if (ageInMs > thirtyDaysInMs) {
      const daysPassed = Math.floor(ageInMs / (24 * 60 * 60 * 1000));
      replacement = {
        eligible: false,
        reason: `30-day replacement warranty period expired (${daysPassed} days since purchase).`,
      };
    } else {
      replacement = {
        eligible: true,
        reason: "Eligible for replacement under 30-day warranty policy.",
      };
    }
  }

  return {
    ok: true,
    invoice: {
      invoiceId: invoice.invoiceId,
      orderNumber: invoice.order.orderNumber,
      customer: {
        id: invoice.order.customer.id,
        name: invoice.order.customer.name,
        email: invoice.order.customer.email,
      },
      products,
      amount: invoice.total,
      currency: invoice.currency,
      payment: {
        method: payment?.method || "Unknown",
        status: payment?.status || StorePaymentStatus.PENDING,
        transactionId: payment?.transactionId || payment?.providerPaymentId || null,
      },
      orderStatus: invoice.order.status,
      purchaseDate: invoice.order.createdAt.toISOString(),
      deliveryStatus: products.every((product) => product.deliveryStatus === "DELIVERED")
        ? "DELIVERED"
        : "PENDING",
      replacement,
    },
  };
}
