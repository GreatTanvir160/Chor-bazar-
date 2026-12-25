import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
  User,
} from "discord.js";
import { prisma } from "../lib/prisma";
import { BOT_COLORS, emoji } from "../lib/embeds";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://solarnodebd.com";

/**
 * /credit-give — Admin-only command to add store credit (balance) to a linked user.
 * Credit is stored on User.balance and can be used at checkout as a payment method.
 *
 * Usage: /credit-give user:<@user> amount:<number> [reason:<text>]
 */
export async function handleCreditGiveCommand(interaction: ChatInputCommandInteraction) {
  // Real solid embed in interaction chat (non-ephemeral)
  await interaction.deferReply();

  const targetUser: User = interaction.options.getUser("user", true);
  const amount = interaction.options.getNumber("amount", true);
  const reason = interaction.options.getString("reason") ?? "Admin credit grant";

  // Validate amount
  if (amount <= 0 || !isFinite(amount)) {
    const errorEmbed = new EmbedBuilder()
      .setColor(BOT_COLORS.DANGER)
      .setTitle(`${emoji.alert} Invalid Amount`)
      .setDescription(`Amount must be a positive number greater than 0.`)
      .setFooter({ text: "CHOR BAZARplace • Credit System" });
    await interaction.editReply({ embeds: [errorEmbed] });
    return;
  }

  const roundedAmount = Math.round(amount * 100) / 100; // round to 2dp

  try {
    // 1. Find the linked account for this Discord user
    const account = await prisma.account.findFirst({
      where: {
        provider: "discord",
        providerAccountId: targetUser.id,
      },
      select: {
        userId: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            balance: true,
          },
        },
      },
    });

    if (!account || !account.user) {
      const notLinkedEmbed = new EmbedBuilder()
        .setColor(BOT_COLORS.DANGER)
        .setTitle(`${emoji.alert} Account Not Linked`)
        .setDescription(
          `**${targetUser.username}** (<@${targetUser.id}>) has not linked their Discord to **CHOR BAZARplace** yet.\n\n` +
          `They must go to **Dashboard → Settings** and connect Discord before credit can be added.\n\n` +
          `Share this link with them: [Dashboard Settings](${APP_URL}/dashboard/settings)`
        )
        .setFooter({ text: "CHOR BAZARplace • Credit System" })
        .setTimestamp();

      await interaction.editReply({ embeds: [notLinkedEmbed] });
      return;
    }

    const user = account.user;
    const previousBalance = user.balance;
    const newBalance = previousBalance + roundedAmount;

    // 2. Update User.balance atomically
    await prisma.user.update({
      where: { id: user.id },
      data: { balance: newBalance },
    });

    // 3. Log the credit transaction to DB
    await prisma.creditTransaction.create({
      data: {
        userId: user.id,
        amount: roundedAmount,
        reason,
        grantedBy: `${interaction.user.tag} (${interaction.user.id})`,
        previousBalance,
        newBalance,
      },
    });

    // 4. DM the user to notify them
    try {
      const dmEmbed = new EmbedBuilder()
        .setColor(BOT_COLORS.SUCCESS)
        .setTitle(`${emoji.dollar} Credit Added to Your Account!`)
        .setDescription(`**৳${roundedAmount.toFixed(2)}** store credit has been added to your **CHOR BAZARplace** balance.`)
        .addFields(
          {
            name: `${emoji.up} Amount Added`,
            value: `> **৳${roundedAmount.toFixed(2)}**`,
            inline: true,
          },
          {
            name: `${emoji.dollar} New Balance`,
            value: `> **৳${newBalance.toFixed(2)}**`,
            inline: true,
          },
          {
            name: `${emoji.message} Reason`,
            value: `> ${reason}`,
            inline: true,
          },
          {
            name: `${emoji.cart} How to use your credit`,
            value:
              `> **1.** Browse products at [solarnodebd.com](${APP_URL})\n` +
              `> **2.** At checkout, select **Balance** as payment method\n` +
              `> **3.** Your credit is deducted instantly`,
            inline: false,
          }
        )
        .setFooter({ text: "CHOR BAZARplace • Credit System" })
        .setTimestamp();

      const dmUser = await interaction.client.users.fetch(targetUser.id);
      await dmUser.send({ embeds: [dmEmbed] });
    } catch {
      console.warn(`[Credit] Could not DM ${targetUser.tag} — DMs may be disabled.`);
    }

    // 5. Reply with solid embed in interaction chat (matching reference image)
    const adminConfirmEmbed = new EmbedBuilder()
      .setColor(BOT_COLORS.SUCCESS)
      .setTitle(`${emoji.verified} Credit Added Successfully`)
      .setDescription(`Store credit has been added to **${user.name}**'s account.`)
      .addFields(
        {
          name: `${emoji.discord} Discord`,
          value: `> <@${targetUser.id}> (\`${targetUser.tag}\`)`,
          inline: true,
        },
        {
          name: `${emoji.logo} Store Account`,
          value: `> \`${user.email}\``,
          inline: true,
        },
        {
          name: `${emoji.dollar} Balance`,
          value: `> **Before:** ৳${previousBalance.toFixed(2)}\n> **Added:** +৳${roundedAmount.toFixed(2)}\n> **New Balance:** ৳${newBalance.toFixed(2)}`,
          inline: false,
        },
        {
          name: `${emoji.message} Reason`,
          value: `> ${reason}`,
          inline: false,
        },
        {
          name: `${emoji.ticket} Granted By`,
          value: `> <@${interaction.user.id}> (\`${interaction.user.tag}\`)`,
          inline: false,
        }
      )
      .setFooter({ text: "CHOR BAZARplace • Credit System" })
      .setTimestamp();

    await interaction.editReply({ embeds: [adminConfirmEmbed] });
  } catch (err) {
    console.error("[Credit] Error executing /credit-give:", err);
    await interaction.editReply({
      content: "❌ An unexpected error occurred while adding credit. Check bot logs.",
    });
  }
}
