/**
 * Discord REST API client for sending messages and embeds.
 * Operates without requiring the Discord Gateway client.
 */

const DISCORD_API_BASE = "https://discord.com/api/v10";

export interface DiscordEmbedFooter {
  text: string;
  icon_url?: string;
}

export interface DiscordEmbedField {
  name: string;
  value: string;
  inline?: boolean;
}

export interface DiscordEmbedAuthor {
  name: string;
  url?: string;
  icon_url?: string;
}

export interface DiscordEmbedImage {
  url: string;
}

export interface DiscordEmbedThumbnail {
  url: string;
}

export interface DiscordEmbed {
  title?: string;
  description?: string;
  url?: string;
  color?: number;
  timestamp?: string;
  footer?: DiscordEmbedFooter;
  author?: DiscordEmbedAuthor;
  image?: DiscordEmbedImage;
  thumbnail?: DiscordEmbedThumbnail;
  fields?: DiscordEmbedField[];
}

export interface DiscordMessageAttachment {
  id: number;
  filename: string;
  description?: string;
}

export interface DiscordMessagePayload {
  content?: string;
  flags?: number;
  embeds?: DiscordEmbed[];
  components?: any[];
  attachments?: DiscordMessageAttachment[];
  files?: Array<{ buffer: Buffer | Uint8Array; filename: string; contentType?: string }>;
}

export interface DiscordRestResult {
  success: boolean;
  messageId?: string;
  channelId?: string;
  error?: string;
  status?: number;
}

export function getBotToken(): string | undefined {
  return process.env.DISCORD_BOT_TOKEN;
}

export async function sendDiscordChannelMessage(
  channelId: string,
  payload: DiscordMessagePayload
): Promise<DiscordRestResult> {
  const token = getBotToken();
  if (!token) {
    return { success: false, error: "DISCORD_BOT_TOKEN is not configured" };
  }
  if (!channelId) {
    return { success: false, error: "Channel ID is missing" };
  }

  try {
    const headers: Record<string, string> = {
      Authorization: `Bot ${token}`,
    };

    let body: BodyInit;

    if (payload.files && payload.files.length > 0) {
      const formData = new FormData();
      const { files, ...restPayload } = payload;
      formData.append("payload_json", JSON.stringify(restPayload));

      files.forEach((file, index) => {
        const blob = new Blob([file.buffer as any], { type: file.contentType || "image/png" });
        formData.append(`files[${index}]`, blob, file.filename);
      });

      body = formData;
    } else {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(payload);
    }

    const res = await fetch(`${DISCORD_API_BASE}/channels/${channelId.trim()}/messages`, {
      method: "POST",
      headers,
      body,
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error(`[Discord REST] Failed to send message to channel ${channelId} (${res.status}):`, errText);
      return { success: false, error: errText, status: res.status };
    }

    const data = await res.json() as { id: string };
    return { success: true, messageId: data.id, status: res.status };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[Discord REST] Network error sending message to channel ${channelId}:`, message);
    return { success: false, error: message };
  }
}

export async function sendDiscordDirectMessage(
  userId: string,
  payload: DiscordMessagePayload
): Promise<DiscordRestResult> {
  const token = getBotToken();
  if (!token) {
    return { success: false, error: "DISCORD_BOT_TOKEN is not configured" };
  }

  try {
    const dmRes = await fetch(`${DISCORD_API_BASE}/users/@me/channels`, {
      method: "POST",
      headers: {
        Authorization: `Bot ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ recipient_id: userId }),
    });

    if (!dmRes.ok) {
      const errText = await dmRes.text();
      return { success: false, error: `Failed to create DM: ${errText}`, status: dmRes.status };
    }

    const dmChannel = await dmRes.json() as { id: string };
    return await sendDiscordChannelMessage(dmChannel.id, payload);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { success: false, error: message };
  }
}

