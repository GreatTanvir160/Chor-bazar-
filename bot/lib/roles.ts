import { Guild, GuildMember, ColorResolvable } from "discord.js";
import { MILESTONE_LEVELS, MilestoneLevel, getHighestMilestone } from "./xp";

export const MILESTONE_ROLE_COLORS: Record<MilestoneLevel, ColorResolvable> = {
  1: 0xcd7f32,   // Bronze
  5: 0xc0c0c0,   // Silver
  10: 0xffd700,  // Gold
  20: 0x10b981,  // Emerald
  30: 0x00e5ff,  // Diamond / Cyan
  40: 0x9333ea,  // Amethyst / Purple
  50: 0xef4444,  // Ruby / Red
  60: 0x3b82f6,  // Sapphire / Blue
  70: 0xa855f7,  // Violet
  80: 0xf43f5e,  // Rose
  90: 0xf59e0b,  // Amber
  100: 0xfbbf24, // Legendary Solar Gold
};

/**
 * Finds or automatically creates the Discord role for a milestone level
 */
export async function getOrCreateMilestoneRole(guild: Guild, milestone: MilestoneLevel) {
  const roleName = `Level ${milestone}`;
  let role = guild.roles.cache.find((r) => r.name.toLowerCase() === roleName.toLowerCase());

  if (!role) {
    try {
      role = await guild.roles.create({
        name: roleName,
        color: MILESTONE_ROLE_COLORS[milestone] ?? 0x10b981,
        hoist: milestone >= 50, // Display separately in sidebar for elite levels
        mentionable: false,
        reason: `CHOR BAZARplace automatic milestone level role (${roleName})`,
      });
      console.log(`[Bot Roles] Created milestone role: "${roleName}" in guild ${guild.name}`);
    } catch (err) {
      console.error(`[Bot Roles] Failed to create milestone role "${roleName}":`, err);
    }
  }

  return role;
}

/**
 * Synchronizes a member's milestone role based on their level.
 * Awards their highest milestone role (e.g. "Level 20") and cleans up lower milestone roles.
 * Returns the target role always (if milestone found), so callers can log the sync.
 */
export async function syncMemberLevelRole(guild: Guild, member: GuildMember, level: number) {
  const milestone = getHighestMilestone(level);
  if (!milestone) return null;

  try {
    const targetRole = await getOrCreateMilestoneRole(guild, milestone);
    if (!targetRole) return null;

    // Force-fetch the member to get fresh roles (avoid stale cache)
    let freshMember: GuildMember;
    try {
      freshMember = await guild.members.fetch({ user: member.id, force: true });
    } catch {
      freshMember = member;
    }

    // Remove any other milestone roles that are not the target
    const rolesToRemove = freshMember.roles.cache.filter((r) => {
      const match = r.name.match(/^Level\s+(\d+)$/i);
      if (!match) return false;
      const rLevel = parseInt(match[1], 10);
      return MILESTONE_LEVELS.includes(rLevel as MilestoneLevel) && rLevel !== milestone;
    });

    if (rolesToRemove.size > 0) {
      await freshMember.roles.remove(rolesToRemove).catch(() => null);
      console.log(`[Bot Roles] Removed ${rolesToRemove.size} old milestone role(s) from @${freshMember.user.tag}`);
    }

    if (!freshMember.roles.cache.has(targetRole.id)) {
      await freshMember.roles.add(targetRole);
      console.log(`[Bot Roles] Assigned "${targetRole.name}" to @${freshMember.user.tag}`);
    } else {
      console.log(`[Bot Roles] @${freshMember.user.tag} already has "${targetRole.name}"`);
    }

    // Always return the target role so callers know which role this member should have
    return targetRole;
  } catch (err) {
    console.error(`[Bot Roles] Error syncing milestone role for member ${member.user.tag}:`, err);
    return null;
  }
}

/**
 * Finds or automatically creates the default "Member" role in the server
 */
export async function getOrCreateMemberRole(guild: Guild) {
  const configuredRoleId = process.env.DISCORD_AUTOROLE_ID || process.env.DISCORD_MEMBER_ROLE_ID;

  if (configuredRoleId) {
    const role =
      guild.roles.cache.get(configuredRoleId) ||
      (await guild.roles.fetch(configuredRoleId).catch(() => null));
    if (role) return role;
  }

  // Look for role named "Member" or "Members" (case-insensitive)
  let role = guild.roles.cache.find(
    (r) => r.name.toLowerCase() === "member" || r.name.toLowerCase() === "members"
  );

  if (!role) {
    try {
      role = await guild.roles.create({
        name: "Member",
        color: 0x38bdf8, // Sky Blue
        hoist: false,
        mentionable: false,
        reason: "CHOR BAZARplace AutoRole: Default role for all server members",
      });
      console.log(`[AutoRole] Created default "Member" role in guild ${guild.name}`);
    } catch (err) {
      console.error(`[AutoRole] Failed to create "Member" role in ${guild.name}:`, err);
    }
  }

  return role || null;
}

/**
 * Assigns the default "Member" autorole to a newly joined member
 */
export async function assignAutoRole(member: GuildMember): Promise<boolean> {
  if (member.user.bot) return false;

  try {
    const role = await getOrCreateMemberRole(member.guild);
    if (!role) {
      console.warn(`[AutoRole] Could not find or create "Member" role in ${member.guild.name}`);
      return false;
    }

    if (!member.roles.cache.has(role.id)) {
      await member.roles.add(role, "AutoRole: Automatically granted upon joining the server");
      console.log(`[AutoRole] ✅ Assigned "${role.name}" role to @${member.user.tag} (${member.id})`);
      return true;
    }

    return false;
  } catch (err: any) {
    console.error(`[AutoRole] ❌ Failed to assign "Member" role to @${member.user.tag}:`, err.message || err);
    return false;
  }
}

