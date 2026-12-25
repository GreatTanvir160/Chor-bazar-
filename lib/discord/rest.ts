/**
 * Discord REST API client for sending messages and embeds from Next.js server routes.
 * Operates without requiring the Discord Gateway client or IPC.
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
  error?: string;
  status?: number;
}

function getBotToken(): string | null {
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token) {
    console.warn("[Discord REST] DISCORD_BOT_TOKEN is not configured.");
    return null;
  }
  return token.startsWith("Bot ") ? token : `Bot ${token}`;
}

/**
 * Send a message to a Discord channel via REST API (supports JSON and Multipart attachments)
 */
export async function sendDiscordChannelMessage(
  channelId: string,
  payload: DiscordMessagePayload
): Promise<DiscordRestResult> {
  const token = getBotToken();
  if (!token) {
    return { success: false, error: "DISCORD_BOT_TOKEN is not configured." };
  }

  if (!channelId || !channelId.trim()) {
    return { success: false, error: "Channel ID is empty." };
  }

  try {
    let headers: Record<string, string> = {
      Authorization: token,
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

/**
 * Send a direct message to a user via REST API
 */
export async function sendDiscordDirectMessage(
  userId: string,
  payload: DiscordMessagePayload
): Promise<DiscordRestResult> {
  const token = getBotToken();
  if (!token) {
    return { success: false, error: "DISCORD_BOT_TOKEN is not configured." };
  }

  if (!userId || !userId.trim()) {
    return { success: false, error: "User ID is empty." };
  }

  try {
    // 1. Open or get DM channel
    const dmRes = await fetch(`${DISCORD_API_BASE}/users/@me/channels`, {
      method: "POST",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ recipient_id: userId.trim() }),
    });

    if (!dmRes.ok) {
      const errText = await dmRes.text();
      console.error(`[Discord REST] Failed to open DM with user ${userId}:`, errText);
      return { success: false, error: errText, status: dmRes.status };
    }

    const dmChannel = await dmRes.json() as { id: string };

    // 2. Send message to DM channel
    return await sendDiscordChannelMessage(dmChannel.id, payload);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[Discord REST] Failed to send DM to user ${userId}:`, message);
    return { success: false, error: message };
  }
}

export const MILESTONE_ROLE_CONFIG: Record<
  number,
  { name: string; color: number; hoist: boolean }
> = {
  1: { name: "Level 1", color: 0xcd7f32, hoist: false },    // Bronze
  5: { name: "Level 5", color: 0xc0c0c0, hoist: false },    // Silver
  10: { name: "Level 10", color: 0xffd700, hoist: false },  // Gold
  20: { name: "Level 20", color: 0x10b981, hoist: false },  // Emerald
  30: { name: "Level 30", color: 0x00e5ff, hoist: false },  // Diamond Cyan
  40: { name: "Level 40", color: 0x9333ea, hoist: false },  // Amethyst Purple
  50: { name: "Level 50", color: 0xef4444, hoist: true },   // Ruby Red
  60: { name: "Level 60", color: 0x3b82f6, hoist: true },   // Sapphire Blue
  70: { name: "Level 70", color: 0xa855f7, hoist: true },   // Violet
  80: { name: "Level 80", color: 0xf43f5e, hoist: true },   // Rose
  90: { name: "Level 90", color: 0xf59e0b, hoist: true },   // Amber
  100: { name: "Level 100", color: 0xfbbf24, hoist: true }, // Legendary Solar Gold
};

const MILESTONE_LEVEL_LIST = [1, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

/**
 * Synchronize a Discord guild member's milestone role based on their level (1-100).
 * Continuous leveling is supported (1-100), but roles are awarded strictly at:
 * Level 1, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100.
 * Any lower/other milestone roles are automatically cleaned up.
 */
export async function syncGuildMemberMilestoneRole(
  guildId: string,
  discordUserId: string,
  level: number
): Promise<{
  success: boolean;
  milestoneAwarded?: number | null;
  roleName?: string;
  roleId?: string;
  error?: string;
}> {
  const token = getBotToken();
  if (!token) return { success: false, error: "Bot token not configured" };
  if (!guildId || !discordUserId) return { success: false, error: "Guild ID or User ID missing" };

  try {
    // 1. Calculate highest achieved milestone level
    const achieved = MILESTONE_LEVEL_LIST.filter((m) => level >= m);
    const targetMilestone = achieved.length > 0 ? achieved[achieved.length - 1] : null;

    // 2. Fetch all roles in guild
    const rolesRes = await fetch(`${DISCORD_API_BASE}/guilds/${guildId}/roles`, {
      headers: { Authorization: token },
    });
    if (!rolesRes.ok) {
      const err = await rolesRes.text();
      return { success: false, error: `Failed to fetch guild roles: ${err}` };
    }
    const roles = (await rolesRes.json()) as Array<{ id: string; name: string }>;

    // Map existing Level X roles
    const milestoneRolesByName = new Map<string, string>();
    const allMilestoneRoleIds = new Set<string>();

    for (const role of roles) {
      const match = role.name.match(/^Level\s+(\d+)$/i);
      if (match) {
        const lvlNum = parseInt(match[1], 10);
        if (MILESTONE_LEVEL_LIST.includes(lvlNum)) {
          milestoneRolesByName.set(`level ${lvlNum}`, role.id);
          allMilestoneRoleIds.add(role.id);
        }
      }
    }

    // 3. Ensure target milestone role exists if user is level >= 1
    let targetRoleId: string | null = null;
    let targetRoleName: string | undefined;

    if (targetMilestone) {
      targetRoleName = `Level ${targetMilestone}`;
      const existingId = milestoneRolesByName.get(targetRoleName.toLowerCase());

      if (existingId) {
        targetRoleId = existingId;
      } else {
        // Create role dynamically if not yet present
        const cfg = MILESTONE_ROLE_CONFIG[targetMilestone] || {
          color: 0x10b981,
          hoist: targetMilestone >= 50,
        };
        const createRes = await fetch(`${DISCORD_API_BASE}/guilds/${guildId}/roles`, {
          method: "POST",
          headers: {
            Authorization: token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: targetRoleName,
            color: cfg.color,
            hoist: cfg.hoist,
            mentionable: false,
          }),
        });
        if (createRes.ok) {
          const created = (await createRes.json()) as { id: string };
          targetRoleId = created.id;
          allMilestoneRoleIds.add(created.id);
        }
      }
    }

    // 4. Fetch member's current roles
    const memberRes = await fetch(`${DISCORD_API_BASE}/guilds/${guildId}/members/${discordUserId}`, {
      headers: { Authorization: token },
    });
    if (!memberRes.ok) {
      const err = await memberRes.text();
      return { success: false, error: `Member not found in guild (${memberRes.status}): ${err}` };
    }
    const member = (await memberRes.json()) as { roles: string[] };
    const memberRoles = new Set(member.roles || []);

    // 5. Remove any other milestone roles the member holds
    for (const rId of memberRoles) {
      if (allMilestoneRoleIds.has(rId) && rId !== targetRoleId) {
        await fetch(`${DISCORD_API_BASE}/guilds/${guildId}/members/${discordUserId}/roles/${rId}`, {
          method: "DELETE",
          headers: { Authorization: token },
        }).catch(() => null);
      }
    }

    // 6. Assign target milestone role if member doesn't already have it
    if (targetRoleId && !memberRoles.has(targetRoleId)) {
      const addRes = await fetch(
        `${DISCORD_API_BASE}/guilds/${guildId}/members/${discordUserId}/roles/${targetRoleId}`,
        {
          method: "PUT",
          headers: { Authorization: token },
        }
      );
      if (!addRes.ok) {
        const err = await addRes.text();
        console.warn(`[Discord REST] Could not assign role ${targetRoleName} to ${discordUserId}:`, err);
      } else {
        console.log(`[Discord REST] Assigned "${targetRoleName}" to member ${discordUserId}`);
      }
    }

    return {
      success: true,
      milestoneAwarded: targetMilestone,
      roleName: targetRoleName,
      roleId: targetRoleId ?? undefined,
    };
  } catch (err: any) {
    console.error("[Discord REST] Error in syncGuildMemberMilestoneRole:", err);
    return { success: false, error: err.message || String(err) };
  }
}

