import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { StoreReplacementStatus } from "@prisma/client";

function hasBotSecret(request: Request) {
  const configuredSecret = process.env.DISCORD_BOT_API_SECRET;
  const providedSecret = request.headers.get("x-discord-bot-secret") || "";
  if (!configuredSecret || providedSecret.length !== configuredSecret.length) return false;
  return timingSafeEqual(Buffer.from(providedSecret), Buffer.from(configuredSecret));
}

export async function POST(request: Request) {
  if (!hasBotSecret(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const invoiceId = typeof body?.invoiceId === "string" ? body.invoiceId.trim().toUpperCase() : "";
  const orderItemIdInput = typeof body?.orderItemId === "string" ? body.orderItemId.trim() : "";
  const reason = typeof body?.reason === "string" ? body.reason.trim() : "Replacement approved by support";
  const staffDiscordId = typeof body?.staffDiscordId === "string" ? body.staffDiscordId.trim() : "Staff";
  const ticketId = typeof body?.ticketId === "string" ? body.ticketId.trim() : null;

  if (!invoiceId) {
    return NextResponse.json({ ok: false, error: "Invoice ID is required" }, { status: 400 });
  }

  const invoice = await prisma.storeInvoice.findUnique({
    where: { invoiceId },
    include: {
      order: {
        include: {
          items: true,
          customer: true,
        },
      },
    },
  });

  if (!invoice || !invoice.order) {
    return NextResponse.json({ ok: false, error: "Invoice not found" }, { status: 404 });
  }

  const order = invoice.order;
  const targetItem = orderItemIdInput
    ? order.items.find((i) => i.id === orderItemIdInput)
    : order.items[0];

  if (!targetItem) {
    return NextResponse.json({ ok: false, error: "Order item not found" }, { status: 404 });
  }

  try {
    const replacement = await prisma.storeReplacement.upsert({
      where: {
        orderId_orderItemId: {
          orderId: order.id,
          orderItemId: targetItem.id,
        },
      },
      update: {
        status: StoreReplacementStatus.APPROVED,
        reason,
        resolvedBy: staffDiscordId,
        resolvedAt: new Date(),
        ticketId: ticketId ?? undefined,
      },
      create: {
        orderId: order.id,
        orderItemId: targetItem.id,
        customerId: order.customerId,
        ticketId: ticketId ?? undefined,
        status: StoreReplacementStatus.APPROVED,
        reason,
        resolvedBy: staffDiscordId,
        resolvedAt: new Date(),
      },
    });

    return NextResponse.json({
      ok: true,
      message: "Replacement approved successfully.",
      replacement: {
        id: replacement.id,
        status: replacement.status,
        orderId: replacement.orderId,
        orderItemId: replacement.orderItemId,
        productName: targetItem.productName,
        resolvedBy: replacement.resolvedBy,
        resolvedAt: replacement.resolvedAt,
      },
    });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error("[Replacement Approve] Error creating/updating replacement:", err);
    return NextResponse.json({ ok: false, error: errorMsg }, { status: 500 });
  }
}
