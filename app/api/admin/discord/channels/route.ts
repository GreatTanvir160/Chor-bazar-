import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();

    const token = process.env.DISCORD_BOT_TOKEN;
    const guildId = process.env.DISCORD_GUILD_ID;

    if (!token || !guildId) {
      return NextResponse.json(
        { error: "DISCORD_BOT_TOKEN or DISCORD_GUILD_ID is not configured in .env" },
        { status: 500 }
      );
    }

    const botToken = token.startsWith("Bot ") ? token : `Bot ${token}`;
    const res = await fetch(`https://discord.com/api/v10/guilds/${guildId}/channels`, {
      headers: {
        Authorization: botToken,
      },
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json({ error: `Discord API returned ${res.status}: ${errText}` }, { status: res.status });
    }

    const channels: any[] = await res.json();
    // Filter for Text channels (type 0) and Announcement channels (type 5)
    const textChannels = channels
      .filter((c) => c.type === 0 || c.type === 5)
      .map((c) => ({
        id: c.id,
        name: c.name,
        type: c.type,
        parent_id: c.parent_id,
        position: c.position,
      }))
      .sort((a, b) => a.position - b.position);

    return NextResponse.json({ channels: textChannels });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Unauthorized" }, { status: 401 });
  }
}
