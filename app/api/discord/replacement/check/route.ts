import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { confirmInvoiceForDiscord } from "@/lib/discord/invoice-confirmation";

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
  const discordUserId = typeof body?.discordUserId === "string" ? body.discordUserId.trim() : "";

  if (!invoiceId) {
    return NextResponse.json({ ok: false, error: "Invoice ID is required" }, { status: 400 });
  }

  const confirmation = await confirmInvoiceForDiscord(invoiceId, discordUserId);
  if (!confirmation.ok) {
    return NextResponse.json({ ok: false, error: confirmation.message }, { status: 404 });
  }

  const inv = confirmation.invoice;

  // Check if customer has linked this Discord account
  let discordAccountMatched = false;
  const customer = await prisma.storeCustomer.findUnique({
    where: { id: inv.customer.id },
    select: { userId: true },
  });

  if (customer?.userId && discordUserId) {
    const account = await prisma.account.findFirst({
      where: {
        userId: customer.userId,
        provider: "discord",
        providerAccountId: discordUserId,
      },
    });
    if (account) {
      discordAccountMatched = true;
    }
  }

  return NextResponse.json({
    ok: true,
    invoiceId: inv.invoiceId,
    orderNumber: inv.orderNumber,
    customer: inv.customer,
    discordAccountMatched,
    eligible: inv.replacement.eligible,
    reason: inv.replacement.reason,
    replacementStatus: inv.replacement.replacementStatus,
    replacementId: inv.replacement.replacementId,
    products: inv.products,
  });
}
