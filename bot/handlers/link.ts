import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} from "discord.js";
import { prisma } from "../lib/prisma";
import { BOT_COLORS, emoji } from "../lib/embeds";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://solarnodebd.com";

/**
 * /link — Lets a Discord user check and manage their CHOR BAZARplace account link.
 * Shows their current link status, balance, and XP if linked.
 * Gives them a direct button to the dashboard settings to link/view their account.
 */
export async function handleLinkCommand(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

  const discordId = interaction.user.id;
  const discordTag = interaction.user.tag;
  const avatarUrl = interaction.user.displayAvatarURL({ extension: "png", size: 64 });

  try {
    // Check if already linked
    const account = await prisma.account.findFirst({
      where: {
        provider: "discord",
        providerAccountId: discordId,
      },
      select: {
        userId: true,
        username: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            balance: true,
            role: true,
            createdAt: true,
          },
        },
      },
    });

    const dashboardUrl = `${APP_URL}/dashboard/settings`;
    const loginUrl = `${APP_URL}/login`;

    const linkButton = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setLabel(account ? "Manage Account" : "Link Your Account")
        .setStyle(ButtonStyle.Link)
        .setURL(account ? dashboardUrl : loginUrl)
        .setEmoji("🔗")
    );

    if (account && account.user) {
      // ── LINKED ──────────────────────────────────────────────
      const user = account.user;

      // Fetch customer XP/level too
      const customer = await prisma.storeCustomer.findUnique({
        where: { userId: user.id },
        select: { xp: true, level: true, orders: { where: { status: "COMPLETED" }, select: { total: true } } },
      });

      const totalOrders = customer?.orders.length ?? 0;
      const totalSpent = customer?.orders.reduce((s, o) => s + o.total, 0) ?? 0;
      const linkedTs = Math.floor(new Date(account.createdAt).getTime() / 1000);

      const embed = new EmbedBuilder()
        .setColor(BOT_COLORS.SUCCESS)
        .setTitle(`${emoji.verified} Discord Account Linked`)
        .setThumbnail(avatarUrl)
        .setDescription(
          `Your Discord account is linked to **CHOR BAZARplace**.\n` +
          `You can manage your account settings from the dashboard.`
        )
        .addFields(
          {
            name: `${emoji.discord} Discord`,
            value: `> **Tag:** \`${discordTag}\`\n> **ID:** \`${discordId}\``,
            inline: true,
          },
          {
            name: `${emoji.logo} Store Account`,
            value: `> **Name:** ${user.name}\n> **Email:** \`${user.email}\``,
            inline: true,
          },
          {
            name: `${emoji.dollar} Balance & XP`,
            value:
              `> **Balance:** ৳${user.balance.toFixed(2)}\n` +
              `> **Level:** ${customer?.level ?? 0} (${(customer?.xp ?? 0).toLocaleString()} XP)\n` +
              `> **Orders:** ${totalOrders} completed (৳${totalSpent.toFixed(2)} spent)`,
            inline: false,
          },
          {
            name: `${emoji.message} Linked Since`,
            value: `> <t:${linkedTs}:F>`,
            inline: false,
          }
        )
        .setFooter({ text: "CHOR BAZARplace • Account Linking" })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed], components: [linkButton] });
    } else {
      // ── NOT LINKED ───────────────────────────────────────────
      const embed = new EmbedBuilder()
        .setColor(BOT_COLORS.INFO)
        .setTitle(`${emoji.discord} Link Your Discord Account`)
        .setThumbnail(avatarUrl)
        .setDescription(
          `Your Discord account (**${discordTag}**) is **not yet linked** to CHOR BAZARplace.\n\n` +
          `**How to link:**\n` +
          `> **1.** Log in (or create an account) at [solarnodebd.com](${loginUrl})\n` +
          `> **2.** Go to **Dashboard → Settings**\n` +
          `> **3.** Click **Connect Discord** and authorize\n\n` +
          `Once linked you'll be able to:\n` +
          `${emoji.right} View your profile, XP, and rank card via \`/profile\`\n` +
          `${emoji.right} Receive credit added by admins directly to your balance\n` +
          `${emoji.right} Earn and track milestone roles as you level up`
        )
        .setFooter({ text: "CHOR BAZARplace • Account Linking" })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed], components: [linkButton] });
    }
  } catch (err) {
    console.error("[Link] Error handling /link command:", err);
    await interaction.editReply({
      content: "❌ An error occurred while checking your account link status.",
    });
  }
}
