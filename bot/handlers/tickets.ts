import {
  ActionRowBuilder,
  AttachmentBuilder,
  ButtonBuilder,
  ButtonStyle,
  ButtonInteraction,
  ChannelType,
  ChatInputCommandInteraction,
  Client,
  MessageFlags,
  PermissionFlagsBits,
  StringSelectMenuBuilder,
  StringSelectMenuInteraction,
  TextChannel,
} from "discord.js";
import path from "path";
import fs from "fs";
import { prisma } from "../lib/prisma";
import {
  buildMasterTicketPanelEmbed,
  buildTicketWelcomeEmbed,
  buildReplacementVerificationEmbed,
  emoji,
  BOT_COLORS,
  DISCORD_EMOJI_PARTS,
} from "../lib/embeds";
import { buildMasterTicketPanelV2 } from "../lib/componentsV2";
import { sendDiscordChannelMessage } from "../lib/rest";
import { getTicketChannelOverwrites } from "../lib/permissions";
import { DiscordTicketType, DiscordTicketStatus } from "@prisma/client";
import {
  collectTranscript,
  formatTranscriptText,
  sendTranscriptToLogChannel,
  sendTranscriptDM,
  buildReviewPromptEmbed,
  buildReviewPromptRow,
} from "./transcript";

/**
 * Builds the 3 dropdown select menus matching the user design:
 * 1. Purchase & Request dropdown
 * 2. Support & Help Center dropdown
 * 3. Replacement & Fixes dropdown
 */
export function buildTicketSelectMenuRows() {
  // 1. Purchase & Request Dropdown
  const purchaseRow = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("ticket_select_purchase")
      .setPlaceholder("Select a purchase category")
      .addOptions([
        {
          label: "Product Purchase",
          description: "Purchase products with alternative payment methods",
          value: "purchase_product",
          emoji: { id: DISCORD_EMOJI_PARTS.cart.id, name: DISCORD_EMOJI_PARTS.cart.name },
        },
        {
          label: "Payment Questions",
          description: "Payment methods, rates, or transaction guidance",
          value: "purchase_payment_questions",
          emoji: { id: DISCORD_EMOJI_PARTS.link.id, name: DISCORD_EMOJI_PARTS.link.name },
        },
        {
          label: "Product Request",
          description: "Request a custom product or specific software/subscription",
          value: "purchase_product_request",
          emoji: { id: DISCORD_EMOJI_PARTS.gift.id, name: DISCORD_EMOJI_PARTS.gift.name },
        },
        {
          label: "Other Purchase Question",
          description: "General pre-purchase questions or bulk order inquiries",
          value: "purchase_other",
          emoji: { id: DISCORD_EMOJI_PARTS.ticket.id, name: DISCORD_EMOJI_PARTS.ticket.name },
        },
      ])
  );

  // 2. Support & Help Center Dropdown
  const supportRow = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("ticket_select_support")
      .setPlaceholder("Select a support category")
      .addOptions([
        {
          label: "Order Not Received",
          description: "Order completed but credentials not received",
          value: "support_order_not_received",
          emoji: { id: DISCORD_EMOJI_PARTS.ticket.id, name: DISCORD_EMOJI_PARTS.ticket.name },
        },
        {
          label: "Payment Issue",
          description: "Transaction pending, failed, or under review",
          value: "support_payment_issue",
          emoji: { id: DISCORD_EMOJI_PARTS.delete.id, name: DISCORD_EMOJI_PARTS.delete.name },
        },
        {
          label: "Account Issue",
          description: "Problems logging in or accessing your website account",
          value: "support_account_issue",
          emoji: { id: DISCORD_EMOJI_PARTS.link.id, name: DISCORD_EMOJI_PARTS.link.name },
        },
        {
          label: "General Support",
          description: "General inquiries, help, or guidance",
          value: "support_general",
          emoji: { id: DISCORD_EMOJI_PARTS.verified.id, name: DISCORD_EMOJI_PARTS.verified.name },
        },
        {
          label: "Other Support",
          description: "Anything else that requires support assistance",
          value: "support_other",
          emoji: { id: DISCORD_EMOJI_PARTS.ticket.id, name: DISCORD_EMOJI_PARTS.ticket.name },
        },
      ])
  );

  // 3. Replacement & Fixes Dropdown
  const replaceRow = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("ticket_select_replace")
      .setPlaceholder("Select a replacement category")
      .addOptions([
        {
          label: "Product Not Working",
          description: "Delivered product is not functioning properly",
          value: "replace_not_working",
          emoji: { id: DISCORD_EMOJI_PARTS.delete.id, name: DISCORD_EMOJI_PARTS.delete.name },
        },
        {
          label: "Invalid Product / Login",
          description: "Credentials incorrect upon delivery",
          value: "replace_invalid_product",
          emoji: { id: DISCORD_EMOJI_PARTS.delete.id, name: DISCORD_EMOJI_PARTS.delete.name },
        },
        {
          label: "Revoked Product",
          description: "Subscription revoked before warranty period expired",
          value: "replace_revoked_product",
          emoji: { id: DISCORD_EMOJI_PARTS.verified.id, name: DISCORD_EMOJI_PARTS.verified.name },
        },
        {
          label: "Replacement Request",
          description: "General warranty replacement inquiry with Invoice ID",
          value: "replace_request",
          emoji: { id: DISCORD_EMOJI_PARTS.ticket.id, name: DISCORD_EMOJI_PARTS.ticket.name },
        },
        {
          label: "Other Replacement Issue",
          description: "Any other replacement or warranty fix needed",
          value: "replace_other",
          emoji: { id: DISCORD_EMOJI_PARTS.ticket.id, name: DISCORD_EMOJI_PARTS.ticket.name },
        },
      ])
  );

  return [purchaseRow, supportRow, replaceRow];
}

/**
 * Sets up ticket panels in configured channels
 */
export async function handleSetupPanels(interaction: ChatInputCommandInteraction) {
  try {
    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });
  } catch {
    // If already deferred or replied, ignore
  }

  if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
    await interaction.editReply({
      content: "❌ Only administrators can set up ticket panels.",
    });
    return;
  }

  const client = interaction.client;
  // Check target channels - prioritize master panel channel ID
  const targetChannelId =
    process.env.DISCORD_TICKET_PANEL_CHANNEL_ID ||
    process.env.DISCORD_SUPPORT_CHANNEL_ID ||
    process.env.DISCORD_PURCHASE_CHANNEL_ID ||
    interaction.channelId;

  const results: string[] = [];

  // Banner image resolution from public folder (CHOR BAZARplace Green Banner Poster)
  const bannerPath = path.join(process.cwd(), "public", "solar-ticket-banner.png");
  const fallbackBannerPath = path.join(process.cwd(), "public", "hero-bg.jpg");
  const finalBannerPath = fs.existsSync(bannerPath) ? bannerPath : fallbackBannerPath;
  const hasBanner = fs.existsSync(finalBannerPath);

  const v2Components = buildMasterTicketPanelV2(hasBanner);

  if (targetChannelId) {
    try {
      const filesPayload: Array<{ buffer: Buffer; filename: string; contentType?: string }> = [];
      if (hasBanner) {
        filesPayload.push({
          buffer: fs.readFileSync(finalBannerPath),
          filename: "banner.png",
          contentType: "image/png",
        });
      }

      const restResult = await sendDiscordChannelMessage(targetChannelId, {
        flags: 32768, // IS_COMPONENTS_V2
        components: v2Components,
        files: filesPayload.length > 0 ? filesPayload : undefined,
      });

      if (restResult.success && restResult.messageId) {
        await prisma.discordPanelMessage.upsert({
          where: {
            channelId_panelType: {
              channelId: targetChannelId,
              panelType: "SUPPORT",
            },
          },
          update: { messageId: restResult.messageId },
          create: {
            channelId: targetChannelId,
            messageId: restResult.messageId,
            panelType: "SUPPORT",
          },
        });
        results.push(`✅ Components V2 Ticket Panel posted in <#${targetChannelId}>!`);
      } else {
        throw new Error(restResult.error || "Failed to send Components V2 panel via Discord REST API");
      }
    } catch (e) {
      results.push(`❌ Failed to post ticket panel: ${e instanceof Error ? e.message : String(e)}`);
    }
  } else {
    results.push("⚠️ No target channel configured.");
  }

  if (interaction.deferred || interaction.replied) {
    await interaction.editReply({ content: results.join("\n") }).catch(() => null);
  } else {
    await interaction.reply({ content: results.join("\n"), flags: [MessageFlags.Ephemeral] }).catch(() => null);
  }
}

/**
 * Handles dropdown select menu interactions for ticket creation
 */
export async function handleTicketSelectMenu(interaction: StringSelectMenuInteraction) {
  const customId = interaction.customId;
  const selectedValue = interaction.values[0];

  let type: DiscordTicketType = DiscordTicketType.SUPPORT;
  let typePrefix = "sup";
  let label = selectedValue;

  if (customId === "ticket_select_purchase") {
    type = DiscordTicketType.PURCHASE;
    typePrefix = "buy";
    if (selectedValue === "purchase_product") label = "Product Purchase";
    else if (selectedValue === "purchase_payment_questions") label = "Payment Questions";
    else if (selectedValue === "purchase_product_request") label = "Product Request";
    else if (selectedValue === "purchase_other") label = "Other Purchase Question";
    else label = "General Purchase Inquiry";
  } else if (customId === "ticket_select_support") {
    type = DiscordTicketType.SUPPORT;
    typePrefix = "sup";
    if (selectedValue === "support_order_not_received") label = "Order Not Received";
    else if (selectedValue === "support_payment_issue") label = "Payment Issue";
    else if (selectedValue === "support_account_issue") label = "Account Issue";
    else if (selectedValue === "support_general") label = "General Support";
    else if (selectedValue === "support_other") label = "Other Support";
    else label = "General Support";
  } else if (customId === "ticket_select_replace") {
    type = DiscordTicketType.REPLACE;
    typePrefix = "rep";
    if (selectedValue === "replace_not_working") label = "Product Not Working";
    else if (selectedValue === "replace_invalid_product") label = "Invalid Product / Login";
    else if (selectedValue === "replace_revoked_product") label = "Revoked Product";
    else if (selectedValue === "replace_request") label = "Replacement Request";
    else if (selectedValue === "replace_other") label = "Other Replacement Issue";
    else label = "Replacement & Fixes";
  } else {
    return;
  }

  await interaction.deferReply({ flags: [MessageFlags.Ephemeral] }).catch(() => null);

  const guild = interaction.guild;
  if (!guild) {
    await interaction.editReply({ content: "❌ This menu can only be used in a server." });
    return;
  }

  // Check if user already has an open ticket of this type
  const existingTicket = await prisma.discordTicket.findFirst({
    where: {
      discordUserId: interaction.user.id,
      type,
      status: DiscordTicketStatus.OPEN,
    },
  });

  if (existingTicket) {
    const existingChannel = guild.channels.cache.get(existingTicket.channelId);
    if (existingChannel) {
      await interaction.editReply({
        content: `⚠️ You already have an open ${type.toLowerCase()} ticket: <#${existingTicket.channelId}>`,
      });
      return;
    }
  }

  try {
    // 1. Look up if Discord user is linked to a website customer account
    let linkedAccount: { name: string; email: string } | null = null;
    let recentInvoice: string | null = null;

    try {
      const account = await prisma.account.findFirst({
        where: {
          provider: "discord",
          providerAccountId: interaction.user.id,
        },
      });

      if (account?.userId) {
        const cust = await prisma.storeCustomer.findFirst({
          where: { userId: account.userId },
          include: {
            orders: {
              orderBy: { createdAt: "desc" },
              take: 1,
              include: { invoice: true },
            },
          },
        });

        if (cust) {
          linkedAccount = { name: cust.name, email: cust.email };
          const latestOrder = cust.orders[0];
          if (latestOrder?.invoice?.invoiceId) {
            recentInvoice = latestOrder.invoice.invoiceId;
          } else if (latestOrder?.invoiceId) {
            recentInvoice = latestOrder.invoiceId;
          }
        }
      }
    } catch (dbErr) {
      console.warn("[Bot] Note: Customer lookup for ticket creation skipped/error:", dbErr);
    }

    const botUser = interaction.client.user;
    const overwrites = getTicketChannelOverwrites(guild, interaction.user.id, botUser.id);
    const categoryId = process.env.DISCORD_TICKET_CATEGORY_ID;

    const cleanUsername = interaction.user.username.replace(/[^a-zA-Z0-9]/g, "").slice(0, 10);
    const channelName = `ticket-${typePrefix}-${cleanUsername}`;

    const channel = await guild.channels.create({
      name: channelName,
      type: ChannelType.GuildText,
      parent: categoryId || undefined,
      permissionOverwrites: overwrites,
    });

    // Record ticket in database
    await prisma.discordTicket.create({
      data: {
        channelId: channel.id,
        discordUserId: interaction.user.id,
        type,
        status: DiscordTicketStatus.OPEN,
      },
    });

    // Welcome embed & control buttons
    const welcomeEmbed = buildTicketWelcomeEmbed(
      type,
      interaction.user.tag,
      interaction.user.id,
      label,
      linkedAccount,
      recentInvoice
    );

    const actionRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId("ticket_close")
        .setLabel("Close Ticket")
        .setEmoji(DISCORD_EMOJI_PARTS.delete.id)
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId("ticket_claim")
        .setLabel("Claim Ticket")
        .setEmoji(DISCORD_EMOJI_PARTS.verified.id)
        .setStyle(ButtonStyle.Secondary)
    );

    // Send ticket introduction
    await channel.send({
      content: `<@${interaction.user.id}> Welcome! You selected **${label}**.`,
      embeds: [welcomeEmbed],
      components: [actionRow],
    });

    // If REPLACEMENT ticket, immediately present Section 10: PURCHASE VERIFICATION card
    if (type === DiscordTicketType.REPLACE) {
      const verificationEmbed = buildReplacementVerificationEmbed();
      const verifyRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId("ticket_verify_replacement")
          .setLabel("Verify Purchase")
          .setEmoji(DISCORD_EMOJI_PARTS.verified.id)
          .setStyle(ButtonStyle.Success)
      );

      await channel.send({
        embeds: [verificationEmbed],
        components: [verifyRow],
      });
    }

    await interaction.editReply({
      content: `✅ Your ticket for **${label}** has been created: <#${channel.id}>`,
    });
  } catch (error) {
    console.error("[Bot] Failed to create ticket channel:", error);
    await interaction.editReply({
      content: `❌ Failed to create ticket: ${error instanceof Error ? error.message : "Unknown error"}`,
    });
  }
}


/**
 * Handles creation of a ticket channel when a user clicks a panel button
 */
export async function handleTicketCreateButton(interaction: ButtonInteraction) {
  const customId = interaction.customId;
  let type: DiscordTicketType = DiscordTicketType.SUPPORT;

  if (customId === "ticket_create_support") {
    type = DiscordTicketType.SUPPORT;
  } else if (customId === "ticket_create_purchase") {
    type = DiscordTicketType.PURCHASE;
  } else if (customId === "ticket_create_replace") {
    type = DiscordTicketType.REPLACE;
  } else {
    return;
  }

  await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

  const guild = interaction.guild;
  if (!guild) {
    await interaction.editReply({ content: "❌ This button can only be used in a server." });
    return;
  }

  // Check if user already has an open ticket of this type
  const existingTicket = await prisma.discordTicket.findFirst({
    where: {
      discordUserId: interaction.user.id,
      type,
      status: DiscordTicketStatus.OPEN,
    },
  });

  if (existingTicket) {
    const existingChannel = guild.channels.cache.get(existingTicket.channelId);
    if (existingChannel) {
      await interaction.editReply({
        content: `⚠️ You already have an open ${type.toLowerCase()} ticket: <#${existingTicket.channelId}>`,
      });
      return;
    }
  }

  try {
    const botUser = interaction.client.user;
    const overwrites = getTicketChannelOverwrites(guild, interaction.user.id, botUser.id);
    const categoryId = process.env.DISCORD_TICKET_CATEGORY_ID;

    const channelName = `ticket-${type.toLowerCase().slice(0, 4)}-${interaction.user.username.replace(/[^a-zA-Z0-9]/g, "").slice(0, 10)}`;

    const channel = await guild.channels.create({
      name: channelName,
      type: ChannelType.GuildText,
      parent: categoryId || undefined,
      permissionOverwrites: overwrites,
    });

    // Record ticket in database
    await prisma.discordTicket.create({
      data: {
        channelId: channel.id,
        discordUserId: interaction.user.id,
        type,
        status: DiscordTicketStatus.OPEN,
      },
    });

    // Welcome embed & control buttons
    const welcomeEmbed = buildTicketWelcomeEmbed(type, interaction.user.tag, interaction.user.id);
    const actionRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId("ticket_close")
        .setLabel("Close Ticket")
        .setEmoji(DISCORD_EMOJI_PARTS.delete.id)
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId("ticket_claim")
        .setLabel("Claim Ticket")
        .setEmoji(DISCORD_EMOJI_PARTS.verified.id)
        .setStyle(ButtonStyle.Secondary)
    );

    if (type === DiscordTicketType.REPLACE) {
      actionRow.addComponents(
        new ButtonBuilder()
          .setCustomId("ticket_verify_replacement")
          .setLabel("Verify Invoice")
          .setEmoji(DISCORD_EMOJI_PARTS.verified.id)
          .setStyle(ButtonStyle.Primary)
      );
    }

    await channel.send({
      content: `<@${interaction.user.id}> Welcome!`,
      embeds: [welcomeEmbed],
      components: [actionRow],
    });

    await interaction.editReply({
      content: `✅ Your ticket has been created: <#${channel.id}>`,
    });
  } catch (error) {
    console.error("[Bot] Failed to create ticket channel:", error);
    await interaction.editReply({
      content: `❌ Failed to create ticket: ${error instanceof Error ? error.message : "Unknown error"}`,
    });
  }
}

/**
 * Handles closing a ticket
 */
export async function handleTicketClose(interaction: ButtonInteraction) {
  if (interaction.customId !== "ticket_close") return;

  const channel = interaction.channel as TextChannel;
  if (!channel) return;

  const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
  const closeMsg = `${emoji.delete} Ticket closed by <@${interaction.user.id}>. This channel will be automatically deleted in **3 days**.`;

  try {
    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({ content: closeMsg }).catch(async () => {
        await channel.send(closeMsg).catch(() => null);
      });
    } else {
      await channel.send(closeMsg).catch(() => null);
    }
  } catch {
    await channel.send(closeMsg).catch(() => null);
  }

  try {
    // Get ticket data from DB
    const ticket = await prisma.discordTicket.findFirst({
      where: { channelId: channel.id },
    });

    await prisma.discordTicket.updateMany({
      where: {
        channelId: channel.id,
      },
      data: {
        status: DiscordTicketStatus.CLOSED,
        closedAt: new Date(),
      },
    });

    // Collect transcript
    const { messages, count } = await collectTranscript(channel);
    const transcriptText = formatTranscriptText(messages);

    const ticketInfo = {
      channelId: channel.id,
      discordUserId: ticket?.discordUserId || interaction.user.id,
      type: ticket?.type || "SUPPORT",
      claimedBy: ticket?.claimedBy,
      createdAt: ticket?.createdAt || new Date(),
      closedBy: `<@${interaction.user.id}>`,
    };

    // Send transcript to log channel
    await sendTranscriptToLogChannel(ticketInfo, transcriptText, count).catch((e) =>
      console.error("[Bot] Failed to send transcript to log channel:", e)
    );

    // Send transcript + review prompt to user DM
    await sendTranscriptDM(
      ticket?.discordUserId || interaction.user.id,
      ticketInfo,
      transcriptText,
      count
    ).catch((e) => console.error("[Bot] Failed to send transcript DM:", e));

    // Show review prompt in ticket channel (before auto-delete)
    const reviewEmbed = buildReviewPromptEmbed();
    const reviewRow = buildReviewPromptRow(channel.id);
    await channel.send({
      embeds: [reviewEmbed],
      components: [reviewRow],
    }).catch(() => null);

    // Auto-delete after 3 days
    setTimeout(async () => {
      try {
        await channel.delete("Ticket auto-deleted after 3 days");
      } catch (e) {
        console.error("[Bot] Failed to delete ticket channel:", e);
      }
    }, THREE_DAYS_MS);
  } catch (error) {
    console.error("[Bot] Error closing ticket:", error);
  }
}

/**
 * Handles claiming a ticket by staff
 */
export async function handleTicketClaim(interaction: ButtonInteraction) {
  if (interaction.customId !== "ticket_claim") return;

  const channel = interaction.channel as TextChannel;
  if (!channel) return;

  const claimMsg = `${emoji.verified} Ticket claimed by <@${interaction.user.id}>! They will be handling your request.`;

  try {
    await prisma.discordTicket.updateMany({
      where: { channelId: channel.id },
      data: { claimedBy: interaction.user.tag },
    });

    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({ content: claimMsg }).catch(async () => {
        await channel.send(claimMsg).catch(() => null);
      });
    } else {
      await channel.send(claimMsg).catch(() => null);
    }
  } catch (error) {
    console.error("[Bot] Error claiming ticket:", error);
    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: "❌ Failed to claim ticket.",
        flags: [MessageFlags.Ephemeral],
      }).catch(() => null);
    }
  }
}

/**
 * Slash command: /add <user>
 * Adds a member to the current ticket channel
 */
export async function handleTicketAddUserCommand(interaction: ChatInputCommandInteraction) {
  const channel = interaction.channel as TextChannel;
  if (!channel || !channel.isTextBased()) {
    await interaction.reply({ content: "❌ This command can only be used in a text channel.", flags: [MessageFlags.Ephemeral] }).catch(() => null);
    return;
  }

  // Check if channel is a ticket channel
  const isTicket = channel.name.startsWith("ticket-") || await prisma.discordTicket.findFirst({ where: { channelId: channel.id } });
  if (!isTicket) {
    await interaction.reply({ content: "❌ This command can only be used inside an active ticket channel.", flags: [MessageFlags.Ephemeral] }).catch(() => null);
    return;
  }

  const targetUser = interaction.options.getUser("user", true);

  try {
    await channel.permissionOverwrites.edit(targetUser.id, {
      ViewChannel: true,
      SendMessages: true,
      ReadMessageHistory: true,
      AttachFiles: true,
    });

    const addMsg = `${emoji.tick} Successfully added <@${targetUser.id}> to this ticket!`;
    await interaction.reply({ content: addMsg }).catch(async () => {
      await channel.send(addMsg).catch(() => null);
    });
  } catch (error) {
    console.error("[Bot] Error adding user to ticket:", error);
    await interaction.reply({
      content: `❌ Failed to add user: ${error instanceof Error ? error.message : String(error)}`,
      flags: [MessageFlags.Ephemeral],
    }).catch(() => null);
  }
}

/**
 * Slash command: /remove <user>
 * Removes a member from the current ticket channel
 */
export async function handleTicketRemoveUserCommand(interaction: ChatInputCommandInteraction) {
  const channel = interaction.channel as TextChannel;
  if (!channel || !channel.isTextBased()) {
    await interaction.reply({ content: "❌ This command can only be used in a text channel.", flags: [MessageFlags.Ephemeral] }).catch(() => null);
    return;
  }

  const isTicket = channel.name.startsWith("ticket-") || await prisma.discordTicket.findFirst({ where: { channelId: channel.id } });
  if (!isTicket) {
    await interaction.reply({ content: "❌ This command can only be used inside an active ticket channel.", flags: [MessageFlags.Ephemeral] }).catch(() => null);
    return;
  }

  const targetUser = interaction.options.getUser("user", true);

  try {
    await channel.permissionOverwrites.delete(targetUser.id);

    const removeMsg = `${emoji.delete} Successfully removed <@${targetUser.id}> from this ticket.`;
    await interaction.reply({ content: removeMsg }).catch(async () => {
      await channel.send(removeMsg).catch(() => null);
    });
  } catch (error) {
    console.error("[Bot] Error removing user from ticket:", error);
    await interaction.reply({
      content: `❌ Failed to remove user: ${error instanceof Error ? error.message : String(error)}`,
      flags: [MessageFlags.Ephemeral],
    }).catch(() => null);
  }
}

/**
 * Slash command: /close [reason]
 * Closes the current ticket channel with transcript + 3-day auto-delete
 */
export async function handleTicketCloseCommand(interaction: ChatInputCommandInteraction) {
  const channel = interaction.channel as TextChannel;
  if (!channel || !channel.isTextBased()) {
    await interaction.reply({ content: "❌ This command can only be used in a text channel.", flags: [MessageFlags.Ephemeral] }).catch(() => null);
    return;
  }

  const isTicket = channel.name.startsWith("ticket-") || await prisma.discordTicket.findFirst({ where: { channelId: channel.id } });
  if (!isTicket) {
    await interaction.reply({ content: "❌ This command can only be used inside an active ticket channel.", flags: [MessageFlags.Ephemeral] }).catch(() => null);
    return;
  }

  const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
  const reason = interaction.options.getString("reason") || "No reason specified";
  const closeMsg = `${emoji.delete} Ticket closed by <@${interaction.user.id}>.\n**Reason:** ${reason}\n⏳ This channel will be automatically deleted in **3 days**.`;

  await interaction.reply({ content: closeMsg }).catch(async () => {
    await channel.send(closeMsg).catch(() => null);
  });

  try {
    const ticket = await prisma.discordTicket.findFirst({
      where: { channelId: channel.id },
    });

    await prisma.discordTicket.updateMany({
      where: { channelId: channel.id },
      data: {
        status: DiscordTicketStatus.CLOSED,
        closedAt: new Date(),
      },
    });

    // Collect transcript
    const { messages, count } = await collectTranscript(channel);
    const transcriptText = formatTranscriptText(messages);

    const ticketInfo = {
      channelId: channel.id,
      discordUserId: ticket?.discordUserId || interaction.user.id,
      type: ticket?.type || "SUPPORT",
      claimedBy: ticket?.claimedBy,
      createdAt: ticket?.createdAt || new Date(),
      closedBy: `<@${interaction.user.id}> (${reason})`,
    };

    // Send to log channel
    await sendTranscriptToLogChannel(ticketInfo, transcriptText, count).catch((e) =>
      console.error("[Bot] Failed to send transcript to log channel:", e)
    );

    // DM user with transcript + review buttons
    await sendTranscriptDM(
      ticket?.discordUserId || interaction.user.id,
      ticketInfo,
      transcriptText,
      count
    ).catch((e) => console.error("[Bot] Failed to send transcript DM:", e));

    // Show review prompt in ticket channel
    const reviewEmbed = buildReviewPromptEmbed();
    const reviewRow = buildReviewPromptRow(channel.id);
    await channel.send({
      embeds: [reviewEmbed],
      components: [reviewRow],
    }).catch(() => null);

    // Auto-delete after 3 days
    setTimeout(async () => {
      try {
        await channel.delete(`Ticket auto-deleted after 3 days. Closed by ${interaction.user.tag}: ${reason}`);
      } catch (e) {
        console.error("[Bot] Failed to delete ticket channel:", e);
      }
    }, THREE_DAYS_MS);
  } catch (error) {
    console.error("[Bot] Error closing ticket via command:", error);
  }
}


/**
 * Slash command: /delete
 * Instantly deletes the current ticket channel
 */
export async function handleTicketDeleteCommand(interaction: ChatInputCommandInteraction) {
  const channel = interaction.channel as TextChannel;
  if (!channel || !channel.isTextBased()) {
    await interaction.reply({ content: "❌ This command can only be used in a text channel.", flags: [MessageFlags.Ephemeral] }).catch(() => null);
    return;
  }

  const isTicket = channel.name.startsWith("ticket-") || await prisma.discordTicket.findFirst({ where: { channelId: channel.id } });
  if (!isTicket) {
    await interaction.reply({ content: "❌ This command can only be used inside an active ticket channel.", flags: [MessageFlags.Ephemeral] }).catch(() => null);
    return;
  }

  const deleteMsg = `${emoji.delete} Deleting ticket channel immediately...`;
  await interaction.reply({ content: deleteMsg }).catch(async () => {
    await channel.send(deleteMsg).catch(() => null);
  });

  try {
    await prisma.discordTicket.updateMany({
      where: { channelId: channel.id },
      data: {
        status: DiscordTicketStatus.CLOSED,
        closedAt: new Date(),
      },
    });

    setTimeout(async () => {
      try {
        await channel.delete(`Instant delete requested by ${interaction.user.tag}`);
      } catch (e) {
        console.error("[Bot] Failed to delete channel:", e);
      }
    }, 1500);
  } catch (error) {
    console.error("[Bot] Error deleting ticket channel:", error);
  }
}

/**
 * Slash command: /claim
 * Claims the current ticket by staff
 */
export async function handleTicketClaimCommand(interaction: ChatInputCommandInteraction) {
  const channel = interaction.channel as TextChannel;
  if (!channel || !channel.isTextBased()) {
    await interaction.reply({ content: "❌ This command can only be used in a text channel.", flags: [MessageFlags.Ephemeral] }).catch(() => null);
    return;
  }

  const isTicket = channel.name.startsWith("ticket-") || await prisma.discordTicket.findFirst({ where: { channelId: channel.id } });
  if (!isTicket) {
    await interaction.reply({ content: "❌ This command can only be used inside an active ticket channel.", flags: [MessageFlags.Ephemeral] }).catch(() => null);
    return;
  }

  const claimMsg = `${emoji.verified} Ticket claimed by <@${interaction.user.id}>! They will be handling your request.`;

  try {
    await prisma.discordTicket.updateMany({
      where: { channelId: channel.id },
      data: { claimedBy: interaction.user.tag },
    });

    await interaction.reply({ content: claimMsg }).catch(async () => {
      await channel.send(claimMsg).catch(() => null);
    });
  } catch (error) {
    console.error("[Bot] Error claiming ticket via slash command:", error);
    await interaction.reply({
      content: "❌ Failed to claim ticket.",
      flags: [MessageFlags.Ephemeral],
    }).catch(() => null);
  }
}
