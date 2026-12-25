import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
} from "discord.js";
import { prisma } from "../lib/prisma";
import { BOT_COLORS, emoji } from "../lib/embeds";
import { syncMemberLevelRole } from "../lib/roles";
import { getHighestMilestone } from "../lib/xp";

/**
 * /sync-roles — Admin-only command to bulk sync all linked users' milestone roles.
 * Iterates through all users who have Discord accounts linked and a level >= 1,
 * then assigns/cleans their milestone roles accordingly.
 */
export async function handleSyncRolesCommand(
  interaction: ChatInputCommandInteraction
) {
  const guild = interaction.guild;
  if (!guild) {
    await interaction.reply({
      content: "❌ This command can only be used in a server.",
      flags: [MessageFlags.Ephemeral],
    });
    return;
  }

  await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

  try {
    // 1. Find all StoreCustomers with level >= 1 and a linked userId
    const customers = await prisma.storeCustomer.findMany({
      where: {
        level: { gte: 1 },
        userId: { not: null },
      },
      select: {
        id: true,
        name: true,
        userId: true,
        level: true,
      },
    });

    if (customers.length === 0) {
      const noUsersEmbed = new EmbedBuilder()
        .setColor(BOT_COLORS.INFO)
        .setTitle(`${emoji.message} No Users to Sync`)
        .setDescription(
          "No linked users with XP levels were found. Roles are up to date."
        );

      await interaction.editReply({ embeds: [noUsersEmbed] });
      return;
    }

    // 2. Get Discord accounts for those userIds
    const userIds = customers.map((c) => c.userId).filter(Boolean) as string[];
    const discordAccounts = await prisma.account.findMany({
      where: {
        provider: "discord",
        userId: { in: userIds },
        providerAccountId: { not: "" },
      },
      select: {
        userId: true,
        providerAccountId: true,
        username: true,
      },
    });

    // Map userId -> discord info
    const discordByUserId = new Map(
      discordAccounts.map((a) => [a.userId, a])
    );

    let synced = 0;
    let skipped = 0;
    let errors = 0;
    const results: string[] = [];

    for (const customer of customers) {
      const discord = discordByUserId.get(customer.userId!);
      if (!discord) {
        skipped++;
        continue;
      }

      const discordId = discord.providerAccountId;
      const displayName = discord.username || customer.name || discordId;

      try {
        const member = await guild.members.fetch({ user: discordId, force: true }).catch(() => null);
        if (!member) {
          skipped++;
          results.push(`⏭️ **${displayName}** — Not in server`);
          continue;
        }

        // Check if they already have the correct role before sync
        const milestone = getHighestMilestone(customer.level);
        const hadCorrectRole = milestone
          ? member.roles.cache.some(
            (r) => r.name.toLowerCase() === `level ${milestone}`.toLowerCase()
          )
          : false;

        const role = await syncMemberLevelRole(guild, member, customer.level);
        if (role) {
          if (hadCorrectRole) {
            results.push(
              `🔄 **${displayName}** — Level ${customer.level} → **${role.name}** (already correct)`
            );
          } else {
            synced++;
            results.push(
              `✅ **${displayName}** — Level ${customer.level} → **${role.name}** (assigned)`
            );
          }
        } else {
          skipped++;
          results.push(
            `⏭️ **${displayName}** — Level ${customer.level} (no milestone reached yet)`
          );
        }
      } catch (err) {
        errors++;
        results.push(`❌ **${displayName}** — Error syncing`);
        console.error(
          `[sync-roles] Error syncing roles for ${displayName} (${discordId}):`,
          err
        );
      }
    }

    // Build summary embed
    const summaryEmbed = new EmbedBuilder()
      .setColor(BOT_COLORS.SUCCESS)
      .setTitle(`${emoji.verified} Milestone Roles Synced`)
      .setDescription(
        `Processed **${customers.length}** users (${discordAccounts.length} with Discord linked).\n\n` +
        `✅ Synced: **${synced}**\n` +
        `⏭️ Skipped: **${skipped}**\n` +
        `❌ Errors: **${errors}**`
      )
      .setFooter({ text: "CHOR BAZARplace • Role Sync" })
      .setTimestamp();

    // Add detailed results if not too long
    const detailText = results.slice(0, 25).join("\n");
    if (detailText.length > 0 && detailText.length < 1024) {
      summaryEmbed.addFields({
        name: "Details",
        value: detailText,
      });
    }

    if (results.length > 25) {
      summaryEmbed.addFields({
        name: "Note",
        value: `Showing first 25 of ${results.length} results.`,
      });
    }

    await interaction.editReply({ embeds: [summaryEmbed] });
  } catch (err) {
    console.error("[sync-roles] Unexpected error:", err);
    await interaction
      .editReply({
        content:
          "❌ An unexpected error occurred while syncing roles. Check bot logs.",
      })
      .catch(() => null);
  }
}
