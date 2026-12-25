import {
  ChatInputCommandInteraction,
  GuildMember,
  MessageFlags,
  PermissionFlagsBits,
  Role,
} from "discord.js";
import { assignAutoRole, getOrCreateMemberRole } from "../lib/roles";
import { DISCORD_EMOJIS } from "../lib/emojis";

// Custom in-memory role override if set via command
let customAutoRoleId: string | null = null;

export function setCustomAutoRoleId(id: string | null) {
  customAutoRoleId = id;
}

export function getCustomAutoRoleId(): string | null {
  return customAutoRoleId;
}

/**
 * Slash command handler for /autorole [action]
 */
export async function handleAutoRoleCommand(interaction: ChatInputCommandInteraction) {
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
    await interaction.reply({
      content: `${DISCORD_EMOJIS.alert} Only server administrators can configure the AutoRole system.`,
      flags: [MessageFlags.Ephemeral],
    });
    return;
  }

  const subcommand = interaction.options.getSubcommand();
  const guild = interaction.guild;

  if (!guild) {
    await interaction.reply({
      content: "❌ This command can only be used inside a Discord server.",
      flags: [MessageFlags.Ephemeral],
    });
    return;
  }

  // 1. /autorole show
  if (subcommand === "show") {
    const role = customAutoRoleId
      ? guild.roles.cache.get(customAutoRoleId)
      : await getOrCreateMemberRole(guild);

    if (role) {
      await interaction.reply({
        content:
          `### 🛡️ AutoRole System Status\n` +
          `> • **Status:** Active (enabled)\n` +
          `> • **Assigned Role:** <@&${role.id}> (\`${role.name}\`)\n` +
          `> • **Role ID:** \`${role.id}\`\n` +
          `> • **Trigger:** Immediately upon user join (\`GuildMemberAdd\`)`,
        flags: [MessageFlags.Ephemeral],
      });
    } else {
      await interaction.reply({
        content: `⚠️ No "Member" role found or created yet. Use \`/autorole set\` to select one.`,
        flags: [MessageFlags.Ephemeral],
      });
    }
    return;
  }

  // 2. /autorole set [role]
  if (subcommand === "set") {
    const role = interaction.options.getRole("role", true) as Role;
    customAutoRoleId = role.id;

    // Check hierarchy: bot's highest role must be above target role
    const botMember = guild.members.me;
    const canManage = botMember && botMember.roles.highest.position > role.position;

    let warning = "";
    if (!canManage) {
      warning = `\n⚠️ **Hierarchy Warning:** The bot's highest role is **below** <@&${role.id}>! Please move the bot's role higher in **Server Settings → Roles** so it can assign this role.`;
    }

    await interaction.reply({
      content: `✅ **AutoRole Updated:** New members will now automatically receive the <@&${role.id}> role upon joining.${warning}`,
      flags: [MessageFlags.Ephemeral],
    });
    return;
  }

  // 3. /autorole test [user]
  if (subcommand === "test") {
    const targetUser = interaction.options.getUser("user") || interaction.user;
    const member = await guild.members.fetch(targetUser.id).catch(() => null);

    if (!member) {
      await interaction.reply({
        content: `❌ Could not find member in this server.`,
        flags: [MessageFlags.Ephemeral],
      });
      return;
    }

    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });
    const success = await assignAutoRole(member);

    if (success) {
      await interaction.editReply({
        content: `✅ Successfully assigned the Member autorole to <@${member.id}>!`,
      });
    } else {
      const role = await getOrCreateMemberRole(guild);
      const alreadyHas = role && member.roles.cache.has(role.id);
      await interaction.editReply({
        content: alreadyHas
          ? `ℹ️ <@${member.id}> already has the Member role (<@&${role?.id}>).`
          : `❌ Failed to assign autorole. Verify the bot has "Manage Roles" permission and its role is above the target role.`,
      });
    }
    return;
  }

  // 4. /autorole sync-all
  if (subcommand === "sync-all") {
    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

    const role = customAutoRoleId
      ? guild.roles.cache.get(customAutoRoleId)
      : await getOrCreateMemberRole(guild);

    if (!role) {
      await interaction.editReply({
        content: `❌ Could not find or create a Member role to sync.`,
      });
      return;
    }

    try {
      const allMembers = await guild.members.fetch();
      const eligible = allMembers.filter((m) => !m.user.bot && !m.roles.cache.has(role.id));

      let assignedCount = 0;
      let errorCount = 0;

      for (const [, member] of eligible) {
        try {
          await member.roles.add(role, "Bulk AutoRole sync-all command");
          assignedCount++;
          // Small sleep to respect rate limits
          if (assignedCount % 10 === 0) {
            await new Promise((r) => setTimeout(r, 500));
          }
        } catch {
          errorCount++;
        }
      }

      await interaction.editReply({
        content:
          `### 🛡️ AutoRole Bulk Sync Complete\n` +
          `> • **Target Role:** <@&${role.id}>\n` +
          `> • **Total Members Checked:** ${allMembers.size}\n` +
          `> • **Assigned to:** **${assignedCount}** members\n` +
          `> • **Already had role:** ${allMembers.size - eligible.size} members` +
          (errorCount > 0 ? `\n> • **Failed:** ${errorCount} (check role hierarchy)` : ""),
      });
    } catch (err: any) {
      await interaction.editReply({
        content: `❌ Failed to bulk sync members: ${err.message}`,
      });
    }
    return;
  }
}
