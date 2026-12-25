import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ButtonInteraction,
  EmbedBuilder,
  TextChannel,
  Message,
  Collection,
  MessageFlags,
} from "discord.js";
import { prisma } from "../lib/prisma";
import {
  sendDiscordChannelMessage,
  sendDiscordDirectMessage,
  DiscordEmbed,
} from "../lib/rest";
import { emoji, BOT_COLORS, DISCORD_EMOJI_PARTS } from "../lib/embeds";

/**
 * Collect all messages from a ticket channel (up to 500)
 */
export async function collectTranscript(
  channel: TextChannel
): Promise<{ messages: Array<{ author: string; content: string; timestamp: Date; isBot: boolean }>; count: number }> {
  const collected: Array<{ author: string; content: string; timestamp: Date; isBot: boolean }> = [];

  try {
    let lastId: string | undefined;
    let fetched: Collection<string, Message>;

    do {
      fetched = await channel.messages.fetch({
        limit: 100,
        ...(lastId ? { before: lastId } : {}),
      });

      for (const msg of fetched.values()) {
        collected.push({
          author: msg.author.tag,
          content: msg.content || (msg.embeds.length > 0 ? "[Embed]" : msg.attachments.size > 0 ? "[Attachment]" : "[No content]"),
          timestamp: msg.createdAt,
          isBot: msg.author.bot,
        });
      }

      if (fetched.size > 0) {
        lastId = fetched.last()?.id;
      }
    } while (fetched.size === 100 && collected.length < 500);
  } catch (err) {
    console.error("[Transcript] Error fetching messages:", err);
  }

  // Reverse to chronological order
  collected.reverse();

  return { messages: collected, count: collected.length };
}

/**
 * Format transcript messages into a readable text block
 */
export function formatTranscriptText(
  messages: Array<{ author: string; content: string; timestamp: Date; isBot: boolean }>
): string {
  if (messages.length === 0) return "No messages recorded.";

  const lines = messages.map((m) => {
    const time = m.timestamp.toISOString().replace("T", " ").slice(0, 19);
    const prefix = m.isBot ? "🤖" : "👤";
    const content = m.content.length > 200 ? m.content.slice(0, 200) + "..." : m.content;
    return `${prefix} [${time}] ${m.author}: ${content}`;
  });

  return lines.join("\n");
}

/**
 * Send transcript to the dedicated ticket log channel
 */
export async function sendTranscriptToLogChannel(
  ticketData: {
    channelId: string;
    discordUserId: string;
    type: string;
    claimedBy?: string | null;
    createdAt: Date;
    closedBy: string;
  },
  transcriptText: string,
  messageCount: number
): Promise<void> {
  const logChannelId = process.env.DISCORD_TICKET_LOG_CHANNEL_ID;
  if (!logChannelId) {
    console.warn("[Transcript] DISCORD_TICKET_LOG_CHANNEL_ID not set, skipping log.");
    return;
  }

  const embed: DiscordEmbed = {
    title: `${emoji.transcript} Ticket Transcript — ${ticketData.type}`,
    color: BOT_COLORS.INFO,
    description:
      `**User:** <@${ticketData.discordUserId}>\n` +
      `**Type:** \`${ticketData.type}\`\n` +
      `**Claimed By:** ${ticketData.claimedBy || "Unclaimed"}\n` +
      `**Closed By:** ${ticketData.closedBy}\n` +
      `**Opened:** <t:${Math.floor(ticketData.createdAt.getTime() / 1000)}:F>\n` +
      `**Closed:** <t:${Math.floor(Date.now() / 1000)}:F>\n` +
      `**Messages:** ${messageCount}`,
    footer: { text: "CHOR BAZARplace • Ticket Logs" },
    timestamp: new Date().toISOString(),
  };

  // Truncate transcript for embed (Discord limit ~4096 chars for description)
  const truncatedTranscript =
    transcriptText.length > 3800
      ? transcriptText.slice(0, 3800) + "\n... (truncated)"
      : transcriptText;

  const transcriptEmbed: DiscordEmbed = {
    title: `${emoji.file} Conversation Log`,
    color: BOT_COLORS.DARK,
    description: `\`\`\`\n${truncatedTranscript}\n\`\`\``,
  };

  await sendDiscordChannelMessage(logChannelId, {
    embeds: [embed, transcriptEmbed],
  });
}

/**
 * Send transcript + close message + review buttons to user DM
 */
export async function sendTranscriptDM(
  discordUserId: string,
  ticketData: {
    channelId: string;
    type: string;
    claimedBy?: string | null;
    createdAt: Date;
    closedBy: string;
  },
  transcriptText: string,
  messageCount: number
): Promise<void> {
  const closeEmbed: DiscordEmbed = {
    title: `${emoji.ticket} Your Ticket Has Been Closed`,
    color: BOT_COLORS.SUCCESS,
    description:
      `Your **${ticketData.type}** ticket has been closed by ${ticketData.closedBy}.\n\n` +
      `**Ticket Details:**\n` +
      `> • **Type:** \`${ticketData.type}\`\n` +
      `> • **Handled By:** ${ticketData.claimedBy || "Staff"}\n` +
      `> • **Opened:** <t:${Math.floor(ticketData.createdAt.getTime() / 1000)}:R>\n` +
      `> • **Messages:** ${messageCount}\n\n` +
      `Thank you for using **CHOR BAZARplace** ${emoji.logo}!`,
    footer: { text: "CHOR BAZARplace • Ticket Closed" },
    timestamp: new Date().toISOString(),
  };

  // Transcript excerpt for DM (shorter)
  const truncatedTranscript =
    transcriptText.length > 2000
      ? transcriptText.slice(0, 2000) + "\n... (truncated)"
      : transcriptText;

  const transcriptEmbed: DiscordEmbed = {
    title: `${emoji.transcript} Conversation Transcript`,
    color: BOT_COLORS.DARK,
    description: `\`\`\`\n${truncatedTranscript}\n\`\`\``,
  };

  const reviewEmbed: DiscordEmbed = {
    title: `${emoji.like} Rate Your Experience`,
    color: BOT_COLORS.PRIMARY,
    description:
      `We'd love to hear your feedback! How was your support experience?\n\n` +
      `Click a star rating below to leave a review:`,
    footer: { text: "Your review helps us improve our service" },
  };

  // Send DM with embeds
  await sendDiscordDirectMessage(discordUserId, {
    embeds: [closeEmbed, transcriptEmbed, reviewEmbed],
    components: [
      {
        type: 1, // ActionRow
        components: [
          {
            type: 2, // Button
            style: 2, // Secondary
            label: "⭐",
            custom_id: `ticket_review_1_${ticketData.channelId}`,
          },
          {
            type: 2,
            style: 2,
            label: "⭐⭐",
            custom_id: `ticket_review_2_${ticketData.channelId}`,
          },
          {
            type: 2,
            style: 2,
            label: "⭐⭐⭐",
            custom_id: `ticket_review_3_${ticketData.channelId}`,
          },
          {
            type: 2,
            style: 1, // Primary
            label: "⭐⭐⭐⭐",
            custom_id: `ticket_review_4_${ticketData.channelId}`,
          },
          {
            type: 2,
            style: 3, // Success
            label: "⭐⭐⭐⭐⭐",
            custom_id: `ticket_review_5_${ticketData.channelId}`,
          },
        ],
      },
    ],
  });
}

/**
 * Build review prompt buttons row for ticket channel (before auto-delete)
 */
export function buildReviewPromptRow(ticketChannelId: string): ActionRowBuilder<ButtonBuilder> {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`ticket_review_1_${ticketChannelId}`)
      .setLabel("⭐")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`ticket_review_2_${ticketChannelId}`)
      .setLabel("⭐⭐")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`ticket_review_3_${ticketChannelId}`)
      .setLabel("⭐⭐⭐")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`ticket_review_4_${ticketChannelId}`)
      .setLabel("⭐⭐⭐⭐")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId(`ticket_review_5_${ticketChannelId}`)
      .setLabel("⭐⭐⭐⭐⭐")
      .setStyle(ButtonStyle.Success)
  );
}

/**
 * Build review prompt embed for the ticket channel
 */
export function buildReviewPromptEmbed(): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(BOT_COLORS.PRIMARY)
    .setTitle(`${emoji.like} Rate Your Support Experience`)
    .setDescription(
      `Before this ticket is removed, we'd love your feedback!\n\n` +
      `Click a star rating below to rate your experience.\n` +
      `Your review will be posted publicly and helps us improve.\n\n` +
      `-# This channel will be automatically deleted in **3 days**.`
    )
    .setFooter({ text: "CHOR BAZARplace • Customer Feedback" });
}

/**
 * Handle star rating button click (from DM or ticket channel)
 */
export async function handleTicketReviewButton(interaction: ButtonInteraction): Promise<void> {
  const customId = interaction.customId;
  if (!customId.startsWith("ticket_review_")) return;

  // Parse rating and ticket channel ID
  const parts = customId.replace("ticket_review_", "").split("_");
  const rating = parseInt(parts[0], 10);
  const ticketChannelId = parts.slice(1).join("_");

  if (isNaN(rating) || rating < 1 || rating > 5) {
    await interaction.reply({
      content: `${emoji.error} Invalid rating.`,
      flags: [MessageFlags.Ephemeral],
    }).catch(() => null);
    return;
  }

  await interaction.deferReply({ flags: [MessageFlags.Ephemeral] }).catch(() => null);

  try {
    // Look up the ticket from the database
    const ticket = await prisma.discordTicket.findFirst({
      where: { channelId: ticketChannelId },
    });

    if (!ticket) {
      await interaction.editReply({
        content: `${emoji.error} Could not find the ticket associated with this review.`,
      });
      return;
    }

    // Build review embed
    const starDisplay = "⭐".repeat(rating);
    const reviewEmbed: DiscordEmbed = {
      title: `${emoji.like} New Ticket Review`,
      color: rating >= 4 ? BOT_COLORS.SUCCESS : rating >= 3 ? 0xf59e0b : BOT_COLORS.DANGER,
      description:
        `**Rating:** ${starDisplay} (${rating}/5)\n` +
        `**Reviewer:** <@${interaction.user.id}> (\`${interaction.user.tag}\`)\n` +
        `**Ticket Type:** \`${ticket.type}\`\n` +
        `**Handled By:** ${ticket.claimedBy || "Staff"}\n\n` +
        `-# Ticket opened <t:${Math.floor(ticket.createdAt.getTime() / 1000)}:R>`,
      footer: { text: "CHOR BAZARplace • Ticket Reviews" },
      timestamp: new Date().toISOString(),
    };

    // Send to review channel
    const reviewChannelId = process.env.DISCORD_REVIEW_CHANNEL_ID;
    if (reviewChannelId) {
      await sendDiscordChannelMessage(reviewChannelId, {
        embeds: [reviewEmbed],
      });
    }

    // Acknowledge
    await interaction.editReply({
      content: `${emoji.verified} Thank you for your ${starDisplay} review! Your feedback has been recorded.`,
    });

    // Disable the buttons on the original message to prevent duplicate reviews
    try {
      if (interaction.message) {
        const msgComponents = (interaction.message.components[0] as any)?.components as any[] | undefined;
        const disabledRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
          ...(msgComponents?.map((c: any, i: number) =>
            new ButtonBuilder()
              .setCustomId(`ticket_review_done_${i}`)
              .setLabel(c.label || `${i + 1}`)
              .setStyle(i + 1 === rating ? ButtonStyle.Success : ButtonStyle.Secondary)
              .setDisabled(true)
          ) || [])
        );

        await interaction.message.edit({
          components: [disabledRow],
        }).catch(() => null);
      }
    } catch {
      // Ignore errors disabling buttons (e.g., DM message can't be edited by bot)
    }
  } catch (err) {
    console.error("[Transcript] Error handling review button:", err);
    await interaction.editReply({
      content: `${emoji.error} Something went wrong. Please try again.`,
    }).catch(() => null);
  }
}
