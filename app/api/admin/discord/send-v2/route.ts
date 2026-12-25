import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { sendDiscordChannelMessage } from "@/lib/discord/rest";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();

    const body = await req.json();
    const { channelId, payload } = body;

    if (!channelId || !channelId.trim()) {
      return NextResponse.json({ error: "Please select a target Discord channel." }, { status: 400 });
    }

    if (!payload || !payload.components || !Array.isArray(payload.components)) {
      return NextResponse.json({ error: "Invalid Components V2 payload structure." }, { status: 400 });
    }

    // Ensure flags: 32768 is present
    payload.flags = 32768;

    const result = await sendDiscordChannelMessage(channelId.trim(), payload);

    if (result.success) {
      return NextResponse.json({
        success: true,
        messageId: result.messageId,
      });
    } else {
      return NextResponse.json(
        { error: result.error || "Discord rejected the Components V2 message." },
        { status: 400 }
      );
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to send message." }, { status: 500 });
  }
}
