import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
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
  const invoiceId = typeof body?.invoiceId === "string" ? body.invoiceId : "";
  const discordUserId = typeof body?.discordUserId === "string" ? body.discordUserId : "";
  const result = await confirmInvoiceForDiscord(invoiceId, discordUserId);

  if (!result.ok) {
    return NextResponse.json(result, { status: 404 });
  }

  return NextResponse.json(result);
}
