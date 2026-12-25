import {
  AttachmentBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  Guild,
  Message,
  User,
} from "discord.js";
import { prisma } from "../lib/prisma";
import { getLevelInfo, MILESTONE_LEVELS } from "../lib/xp";
import { generateRankCard } from "../lib/card-generator";
import { syncMemberLevelRole } from "../lib/roles";
import { emoji, BOT_COLORS } from "../lib/embeds";

interface ProfileExecutionTarget {
  targetUser: User;
  reply: (options: {
    content?: string;
    embeds?: EmbedBuilder[];
    files?: AttachmentBuilder[];
    ephemeral?: boolean;
  }) => Promise<any>;
  guild: Guild | null;
}

/**
 * Shared core logic for profile inspection
 */
export async function executeProfileCommand({ targetUser, reply, guild }: ProfileExecutionTarget) {
  try {
    // 1. Find linked Account
    const account = await prisma.account.findFirst({
      where: {
        provider: "discord",
        providerAccountId: targetUser.id,
      },
    });

    if (!account || !account.userId) {
      const notLinkedEmbed = new EmbedBuilder()
        .setColor(BOT_COLORS.INFO)
        .setTitle(`${emoji.discord} Discord Account Not Linked`)
        .setDescription(
          `**${targetUser.username}** has not linked their Discord account to **CHOR BAZARplace** yet!\n\n` +
          `**How to Link:**\n` +
          `1. Go to your dashboard: [Dashboard Settings](${process.env.NEXT_PUBLIC_APP_URL || "https://solarnodebd.com"}/dashboard/settings)\n` +
          `2. Click **Connect Discord** to link your account.\n` +
          `3. Earn XP on all your purchases, track orders, and unlock milestone Discord roles!`
        )
        .setFooter({ text: "CHOR BAZARplace Rewards & Profile" });

      await reply({ embeds: [notLinkedEmbed] });
      return;
    }

    // 2. Fetch Customer and Completed Orders
    let customer = await prisma.storeCustomer.findUnique({
      where: { userId: account.userId },
      include: {
        orders: {
          where: { status: "COMPLETED" },
          include: { items: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!customer) {
      const user = await prisma.user.findUnique({
        where: { id: account.userId },
      });

      if (user) {
        // Try finding customer by user email
        const existingByEmail = await prisma.storeCustomer.findFirst({
          where: { email: user.email },
        });

        if (existingByEmail) {
          customer = await prisma.storeCustomer.update({
            where: { id: existingByEmail.id },
            data: { userId: user.id },
            include: {
              orders: {
                where: { status: "COMPLETED" },
                include: { items: true },
                orderBy: { createdAt: "desc" },
              },
            },
          });
        } else {
          // Create initial StoreCustomer so profile always works
          customer = await prisma.storeCustomer.create({
            data: {
              userId: user.id,
              name: user.name || targetUser.username,
              email: user.email,
              xp: 0,
              level: 0,
            },
            include: {
              orders: {
                where: { status: "COMPLETED" },
                include: { items: true },
                orderBy: { createdAt: "desc" },
              },
            },
          });
        }
      }
    }

    if (!customer) {
      await reply({ content: "❌ Customer record could not be found for this linked account." });
      return;
    }

    // 3. Compute Level & Progress
    const levelInfo = getLevelInfo(customer.xp);

    // Compute Rank
    const higherCount = await prisma.storeCustomer.count({
      where: { xp: { gt: customer.xp } },
    });
    const rank = higherCount + 1;

    // Total Amount Spent
    const totalSpent = customer.orders.reduce((acc, order) => acc + (order.total || 0), 0);
    const primaryCurrency = customer.orders[0]?.currency || "USD";

    // Format Join Date
    const joinMonthYear = new Intl.DateTimeFormat("en-US", {
      month: "short",
      year: "numeric",
    }).format(customer.createdAt);

    // 4. Sync / Check Milestone Discord Role
    let roleDisplay = "None yet (Reach Level 1)";
    if (guild) {
      try {
        const member = await guild.members.fetch(targetUser.id).catch(() => null);
        if (member) {
          const syncedRole = await syncMemberLevelRole(guild, member, levelInfo.level);
          if (syncedRole) {
            roleDisplay = `<@&${syncedRole.id}>`;
          }
        }
      } catch (e) {
        console.error("[Profile] Error syncing member role:", e);
      }
    }

    if (roleDisplay === "None yet (Reach Level 1)" && levelInfo.highestMilestone) {
      roleDisplay = `Level ${levelInfo.highestMilestone}`;
    }

    // 5. Generate Visual Rank Card PNG
    const avatarUrl = targetUser.displayAvatarURL({ extension: "png", size: 256 });
    const cardBuffer = await generateRankCard({
      username: targetUser.displayName || targetUser.username,
      avatarUrl,
      level: levelInfo.level,
      currentXp: customer.xp,
      nextLevelXp: levelInfo.nextLevelXp,
      progressPercent: levelInfo.progressPercent,
      rank,
      joinDate: joinMonthYear,
    });

    const cardAttachment = cardBuffer ? new AttachmentBuilder(cardBuffer, { name: "rank-card.png" }) : null;

    // 6. Build Transaction History Summary
    const recentOrders = customer.orders.slice(0, 5);
    const orderLines =
      recentOrders.length > 0
        ? recentOrders
          .map((order) => {
            const dateTs = Math.floor(new Date(order.createdAt).getTime() / 1000);
            const itemsList = order.items
              .map((it) => `${it.productName}${it.variantName ? ` (${it.variantName})` : ""} × ${it.quantity}`)
              .join(", ");
            return `> ${emoji.right} **${order.orderNumber}** (\`${order.invoiceId}\`)\n>   Total: **${order.currency} ${order.total.toFixed(2)}** • <t:${dateTs}:d>\n>   *${itemsList.slice(0, 80)}*`;
          })
          .join("\n\n")
        : `> ${emoji.alert} _No completed transactions yet._`;

    // 7. Assemble Profile Embed
    const profileEmbed = new EmbedBuilder()
      .setColor(BOT_COLORS.PRIMARY)
      .setTitle(`${emoji.logo} Profile — ${targetUser.displayName || targetUser.username}`)
      .setDescription(`Detailed stats and purchase history from **CHOR BAZARplace**.`)
      .addFields(
        {
          name: `${emoji.rocket} Rank & Level`,
          value: `> **Rank:** #${rank}\n> **Level:** ${levelInfo.level}\n> **Current Role:** ${roleDisplay}`,
          inline: true,
        },
        {
          name: `${emoji.light} XP Progress`,
          value: `> **Total XP:** ${customer.xp.toLocaleString()}\n> **Next Level:** +${levelInfo.xpNeededForNext.toLocaleString()} XP needed\n> **Progress:** ${levelInfo.progressPercent}%`,
          inline: true,
        },
        {
          name: `${emoji.dollar} Total Purchases`,
          value: `> **Total Spent:** ${primaryCurrency} ${totalSpent.toFixed(2)}\n> **Orders:** ${customer.orders.length} completed\n> **Joined:** ${joinMonthYear}`,
          inline: true,
        },
        {
          name: `${emoji.transcript} Past Transactions`,
          value: orderLines.slice(0, 1024),
          inline: false,
        }
      )
      .setFooter({ text: "CHOR BAZARplace Loyalty & Reward System" })
      .setTimestamp();

    if (cardAttachment) {
      profileEmbed.setImage("attachment://rank-card.png");
    }

    await reply({
      embeds: [profileEmbed],
      files: cardAttachment ? [cardAttachment] : [],
    });
  } catch (error) {
    console.error("[Profile] Error executing profile command:", error);
    await reply({
      content: "❌ An error occurred while generating your profile card.",
    });
  }
}

/**
 * Handler for slash command: /profile [user]
 */
export async function handleProfileSlashCommand(interaction: ChatInputCommandInteraction) {
  if (!interaction.deferred && !interaction.replied) {
    await interaction.deferReply();
  }
  const targetUser = interaction.options.getUser("user") || interaction.user;

  await executeProfileCommand({
    targetUser,
    reply: (options) => interaction.editReply(options),
    guild: interaction.guild,
  });
}

/**
 * Handler for text command: $profile or $profile @user
 */
export async function handleProfileTextCommand(message: Message) {
  const mentionedUser = message.mentions.users.first();
  const targetUser = mentionedUser || message.author;

  await executeProfileCommand({
    targetUser,
    reply: (options) => message.reply(options),
    guild: message.guild,
  });
}
