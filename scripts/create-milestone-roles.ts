import { REST, Routes } from "discord.js";
import { prisma } from "../lib/prisma";
import { MILESTONE_LEVELS, MilestoneLevel, getHighestMilestone } from "../lib/xp";

export const MILESTONE_ROLE_CONFIG: Record<
  MilestoneLevel,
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

async function main() {
  const token = process.env.DISCORD_BOT_TOKEN;
  const guildId = process.env.DISCORD_GUILD_ID;

  if (!token || !guildId) {
    throw new Error("Missing DISCORD_BOT_TOKEN or DISCORD_GUILD_ID in .env");
  }

  const rest = new REST({ version: "10" }).setToken(token);
  console.log(`=== PROVISIONING DISCORD MILESTONE ROLES FOR GUILD ${guildId} ===`);

  // 1. Fetch current guild roles
  const existingRoles = (await rest.get(Routes.guildRoles(guildId))) as Array<{
    id: string;
    name: string;
    color: number;
    position: number;
  }>;

  const roleMap = new Map<string, { id: string; name: string }>();
  for (const role of existingRoles) {
    roleMap.set(role.name.toLowerCase().trim(), { id: role.id, name: role.name });
  }

  // 2. Ensure each milestone role exists
  const createdOrFoundRoles: Record<number, string> = {};

  for (const milestone of MILESTONE_LEVELS) {
    const config = MILESTONE_ROLE_CONFIG[milestone];
    const key = config.name.toLowerCase().trim();

    if (roleMap.has(key)) {
      const existing = roleMap.get(key)!;
      createdOrFoundRoles[milestone] = existing.id;
      console.log(`[Role Exists] ${config.name} -> ID: ${existing.id}`);
    } else {
      console.log(`[Creating Role] ${config.name}...`);
      try {
        const newRole = (await rest.post(Routes.guildRoles(guildId), {
          body: {
            name: config.name,
            color: config.color,
            hoist: config.hoist,
            mentionable: false,
          },
        })) as { id: string; name: string };

        createdOrFoundRoles[milestone] = newRole.id;
        roleMap.set(key, { id: newRole.id, name: newRole.name });
        console.log(`[Role Created] ${newRole.name} -> ID: ${newRole.id}`);
      } catch (err) {
        console.error(`Failed to create role ${config.name}:`, err);
      }
    }
  }

  console.log("=== ALL MILESTONE ROLES PROVISIONED ===");
  console.log(createdOrFoundRoles);

  // 3. Synchronize all connected Discord users in the database
  console.log("=== SYNCHRONIZING MEMBER ROLES ===");
  const accounts = await prisma.account.findMany({
    where: {
      provider: "discord",
    },
    include: {
      user: true,
    },
  });

  const milestoneRoleIds = new Set(Object.values(createdOrFoundRoles));

  for (const account of accounts) {
    if (!account.providerAccountId) continue;

    const customer = await prisma.storeCustomer.findFirst({
      where: {
        OR: [{ userId: account.userId }, { email: account.user?.email || undefined }],
      },
    });

    const level = customer?.level || 0;
    const targetMilestone = getHighestMilestone(level);
    console.log(
      `Member: ${account.username} (Discord ID: ${account.providerAccountId}) | Level: ${level} | Milestone: ${targetMilestone || "None"}`
    );

    try {
      // Get current member roles in guild
      const member = (await rest.get(
        Routes.guildMember(guildId, account.providerAccountId)
      )) as { roles: string[] };

      const currentRoles = member.roles || [];
      const targetRoleId = targetMilestone ? createdOrFoundRoles[targetMilestone] : null;

      // Remove any lower/other milestone roles
      for (const rId of currentRoles) {
        if (milestoneRoleIds.has(rId) && rId !== targetRoleId) {
          console.log(`Removing lower milestone role ${rId} from @${account.username}...`);
          await rest.delete(Routes.guildMemberRole(guildId, account.providerAccountId, rId));
        }
      }

      // Add target role if needed
      if (targetRoleId && !currentRoles.includes(targetRoleId)) {
        console.log(
          `Assigning Level ${targetMilestone} (Role ID: ${targetRoleId}) to @${account.username}...`
        );
        await rest.put(Routes.guildMemberRole(guildId, account.providerAccountId, targetRoleId));
      }

      console.log(`Synced @${account.username} successfully!`);
    } catch (err: any) {
      console.warn(`Could not sync member ${account.username} (might not be in server):`, err.message || err);
    }
  }

  console.log("=== COMPLETED ALL SYNCS ===");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
