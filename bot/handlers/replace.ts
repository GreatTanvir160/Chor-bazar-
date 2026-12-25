import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ButtonInteraction,
  EmbedBuilder,
  MessageFlags,
  ModalBuilder,
  ModalSubmitInteraction,
  PermissionFlagsBits,
  TextChannel,
  TextInputBuilder,
  TextInputStyle,
} from "discord.js";
import { emoji, BOT_COLORS, DISCORD_EMOJI_PARTS } from "../lib/embeds";
import { sendDiscordDirectMessage, sendDiscordChannelMessage, DiscordEmbed } from "../lib/rest";
import { prisma } from "../lib/prisma";
import { StoreReplacementStatus } from "@prisma/client";

const apiUrl = process.env.DISCORD_BOT_API_URL || "http://localhost:3000";
const apiSecret = process.env.DISCORD_BOT_API_SECRET;

/**
 * Prompt modal for invoice ID when "Verify Invoice" button is clicked in a replace ticket
 */
export async function handleReplaceVerifyButton(interaction: ButtonInteraction) {
  if (interaction.customId !== "ticket_verify_replacement") return;

  const modal = new ModalBuilder()
    .setCustomId("replace_invoice_modal")
    .setTitle("Purchase Verification");

  const invoiceInput = new TextInputBuilder()
    .setCustomId("replaceInvoiceId")
    .setLabel("Invoice ID")
    .setPlaceholder("8f3c1a7e94b2d605-1742390812")
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(100);

  modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(invoiceInput));
  await interaction.showModal(modal);
}

/**
 * Handle submission of the replacement invoice verification modal
 */
export async function handleReplaceModalSubmit(interaction: ModalSubmitInteraction) {
  if (interaction.customId !== "replace_invoice_modal") return;

  await interaction.deferReply();

  const invoiceId = interaction.fields.getTextInputValue("replaceInvoiceId").trim().toUpperCase();

  try {
    const res = await fetch(`${apiUrl}/api/discord/replacement/check`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-discord-bot-secret": apiSecret || "",
      },
      body: JSON.stringify({
        invoiceId,
        discordUserId: interaction.user.id,
      }),
    });

    const data = (await res.json()) as {
      ok: boolean;
      error?: string;
      invoiceId?: string;
      orderNumber?: string;
      eligible?: boolean;
      reason?: string;
      discordAccountMatched?: boolean;
      replacementStatus?: string;
      products?: Array<{
        name: string;
        variant: string | null;
        quantity: number;
        amount: number;
      }>;
    };

    if (!res.ok || !data.ok) {
      await interaction.editReply({
        content: `${emoji.error} ${data.error || "Unable to find or verify this invoice ID."}`,
      });
      return;
    }

    const isEligible = data.eligible;
    const embed = new EmbedBuilder()
      .setColor(isEligible ? BOT_COLORS.SUCCESS : BOT_COLORS.DANGER)
      .setTitle(`${emoji.ticket} Warranty Replacement Check: ${data.invoiceId}`)
      .setDescription(
        `**Order Number:** \`${data.orderNumber}\`\n` +
        `**Discord Account Match:** ${data.discordAccountMatched ? `${emoji.verified} Linked to Purchaser` : `${emoji.alert} Discord Account Not Linked to Purchaser`}\n\n` +
        `**Eligibility Status:** ${isEligible ? `${emoji.verified} **ELIGIBLE**` : `${emoji.error} **INELIGIBLE**`}\n` +
        `**Details:** ${data.reason}`
      )
      .addFields({
        name: `${emoji.product} Items on this Order`,
        value:
          data.products
            ?.map((p) => `> ${emoji.right} **${p.name}**${p.variant ? ` (${p.variant})` : ""} × ${p.quantity}`)
            .join("\n")
            .slice(0, 1024) || "None",
      })
      .setFooter({ text: "CHOR BAZARplace Replacement Verification" })
      .setTimestamp();

    if (isEligible) {
      const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId(`approve_replacement_${data.invoiceId}`)
          .setLabel("Approve Replacement (Staff Only)")
          .setEmoji(DISCORD_EMOJI_PARTS.verified.id)
          .setStyle(ButtonStyle.Success)
      );

      await interaction.editReply({
        embeds: [embed],
        components: [row],
      });
    } else {
      await interaction.editReply({
        embeds: [embed],
      });
    }
  } catch (err) {
    console.error("[Bot] Replacement check error:", err);
    await interaction.editReply({
      content: `${emoji.error} Error connecting to the replacement verification service.`,
    });
  }
}

/**
 * Handle staff clicking "Approve Replacement"
 */
export async function handleApproveReplacementButton(interaction: ButtonInteraction) {
  if (!interaction.customId.startsWith("approve_replacement_")) return;

  const invoiceId = interaction.customId.replace("approve_replacement_", "");

  // Verify staff permission
  const member = interaction.member;
  const isStaff =
    interaction.memberPermissions?.has(PermissionFlagsBits.Administrator) ||
    (process.env.DISCORD_SUPPORT_ROLE_ID &&
      Array.isArray(member?.roles) &&
      member.roles.includes(process.env.DISCORD_SUPPORT_ROLE_ID));

  if (!isStaff) {
    await interaction.reply({
      content: `${emoji.alert} Only support staff or administrators can approve replacements.`,
      flags: [MessageFlags.Ephemeral],
    });
    return;
  }

  await interaction.deferReply();

  try {
    const res = await fetch(`${apiUrl}/api/discord/replacement/approve`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-discord-bot-secret": apiSecret || "",
      },
      body: JSON.stringify({
        invoiceId,
        staffDiscordId: interaction.user.tag,
        ticketId: interaction.channelId,
        reason: `Approved in ticket by ${interaction.user.tag}`,
      }),
    });

    const data = await res.json() as { ok: boolean; message?: string; error?: string };

    if (!res.ok || !data.ok) {
      await interaction.editReply({
        content: `${emoji.error} Failed to approve replacement: ${data.error || "Unknown error"}`,
      });
      return;
    }

    const approveEmbed = new EmbedBuilder()
      .setColor(BOT_COLORS.SUCCESS)
      .setTitle(`${emoji.verified} Replacement Approved!`)
      .setDescription(
        `The replacement for invoice \`${invoiceId}\` has been **APPROVED** by <@${interaction.user.id}>.\n\n` +
        `${emoji.right} Click **"Deliver Replacement"** below to send the replacement credentials to the customer via DM.`
      )
      .setTimestamp();

    // After approval: show "Deliver Replacement" button
    const deliverRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId(`replace_deliver_${invoiceId}`)
        .setLabel("Deliver Replacement")
        .setEmoji(DISCORD_EMOJI_PARTS.gift.id)
        .setStyle(ButtonStyle.Primary)
    );

    await interaction.editReply({
      embeds: [approveEmbed],
      components: [deliverRow],
    });
  } catch (err) {
    console.error("[Bot] Approve replacement error:", err);
    await interaction.editReply({
      content: `${emoji.error} Failed to connect to approval service.`,
    });
  }
}

/**
 * Handle staff clicking "Deliver Replacement" — shows modal for deliverables
 */
export async function handleReplaceDeliverButton(interaction: ButtonInteraction) {
  if (!interaction.customId.startsWith("replace_deliver_")) return;

  const invoiceId = interaction.customId.replace("replace_deliver_", "");

  // Verify staff permission
  const member = interaction.member;
  const isStaff =
    interaction.memberPermissions?.has(PermissionFlagsBits.Administrator) ||
    (process.env.DISCORD_SUPPORT_ROLE_ID &&
      Array.isArray(member?.roles) &&
      member.roles.includes(process.env.DISCORD_SUPPORT_ROLE_ID));

  if (!isStaff) {
    await interaction.reply({
      content: `${emoji.alert} Only support staff or administrators can deliver replacements.`,
      flags: [MessageFlags.Ephemeral],
    });
    return;
  }

  const modal = new ModalBuilder()
    .setCustomId(`replace_deliver_modal_${invoiceId}`)
    .setTitle("Deliver Replacement");

  const productInput = new TextInputBuilder()
    .setCustomId("replaceProductName")
    .setLabel("Product Name")
    .setPlaceholder("Disney+ Premium - 12 Months")
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(200);

  const credentialsInput = new TextInputBuilder()
    .setCustomId("replaceCredentials")
    .setLabel("Replacement Credentials / Details")
    .setPlaceholder("Email: example@email.com\nPassword: newpassword123\nExpiry: 2027-01-01")
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setMaxLength(1000);

  const noteInput = new TextInputBuilder()
    .setCustomId("replaceNote")
    .setLabel("Additional Note (optional)")
    .setPlaceholder("Please change your password after first login.")
    .setStyle(TextInputStyle.Short)
    .setRequired(false)
    .setMaxLength(300);

  modal.addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(productInput),
    new ActionRowBuilder<TextInputBuilder>().addComponents(credentialsInput),
    new ActionRowBuilder<TextInputBuilder>().addComponents(noteInput)
  );

  await interaction.showModal(modal);
}

/**
 * Handle submission of the replacement deliver modal
 * — DMs the customer, logs to review channel, updates DB status to DELIVERED
 */
export async function handleReplaceDeliverModalSubmit(interaction: ModalSubmitInteraction) {
  if (!interaction.customId.startsWith("replace_deliver_modal_")) return;

  const invoiceId = interaction.customId.replace("replace_deliver_modal_", "");

  await interaction.deferReply();

  try {
    const productName = interaction.fields.getTextInputValue("replaceProductName").trim();
    const credentials = interaction.fields.getTextInputValue("replaceCredentials").trim();
    const note = interaction.fields.getTextInputValue("replaceNote")?.trim() || "";

    // Look up replacement + customer info from DB
    const invoice = await prisma.storeInvoice.findFirst({
      where: { invoiceId },
      include: {
        order: {
          include: {
            customer: true,
            replacements: true,
          },
        },
      },
    });

    const customer = invoice?.order?.customer;
    const replacement = invoice?.order?.replacements?.[0];

    // Get Discord user ID from linked account
    let discordUserId: string | null = null;
    if (customer?.userId) {
      const discordAccount = await prisma.account.findFirst({
        where: {
          userId: customer.userId,
          provider: "discord",
        },
        select: { providerAccountId: true },
      });
      discordUserId = discordAccount?.providerAccountId || null;
    }

    // Also check the ticket channel for the user's Discord ID
    if (!discordUserId && interaction.channelId) {
      const ticket = await prisma.discordTicket.findFirst({
        where: { channelId: interaction.channelId },
        select: { discordUserId: true },
      });
      discordUserId = ticket?.discordUserId || null;
    }

    // Build the replacement DM embed
    const dmEmbed: DiscordEmbed = {
      title: `${emoji.verified} Your Replacement Has Been Delivered!`,
      color: BOT_COLORS.SUCCESS,
      description:
        `Hello! Your warranty replacement for **Invoice \`${invoiceId}\`** has been processed.\n\n` +
        `Here are your new replacement credentials:`,
      fields: [
        {
          name: `${emoji.product} Product`,
          value: productName,
          inline: true,
        },
        {
          name: `${emoji.ticket} Invoice`,
          value: `\`${invoiceId}\``,
          inline: true,
        },
        {
          name: `${emoji.key} Replacement Credentials`,
          value: `\`\`\`\n${credentials}\n\`\`\``,
          inline: false,
        },
        ...(note ? [{
          name: `${emoji.alert} Note`,
          value: note,
          inline: false,
        }] : []),
      ],
      footer: { text: "CHOR BAZARplace • Warranty Replacement" },
      timestamp: new Date().toISOString(),
    };

    // DM the customer
    let dmSuccess = false;
    if (discordUserId) {
      const dmResult = await sendDiscordDirectMessage(discordUserId, { embeds: [dmEmbed] });
      dmSuccess = dmResult.success;
    }

    // Send copy to the log/review channel
    const logChannelId = process.env.DISCORD_TICKET_LOG_CHANNEL_ID;
    if (logChannelId) {
      const logEmbed: DiscordEmbed = {
        title: `${emoji.verified} Replacement Delivered`,
        color: BOT_COLORS.SUCCESS,
        description:
          `**Invoice:** \`${invoiceId}\`\n` +
          `**Product:** ${productName}\n` +
          `**Customer:** ${customer ? `${customer.name} (${customer.email})` : "Unknown"}\n` +
          `**Discord:** ${discordUserId ? `<@${discordUserId}>` : "Not linked"}\n` +
          `**Delivered By:** <@${interaction.user.id}> (\`${interaction.user.tag}\`)\n` +
          `**DM Sent:** ${dmSuccess ? `${emoji.verified} Yes` : `${emoji.error} Failed (user may have DMs off)`}`,
        fields: [
          {
            name: `${emoji.key} Credentials Delivered`,
            value: `\`\`\`\n${credentials}\n\`\`\``,
            inline: false,
          },
          ...(note ? [{
            name: `${emoji.alert} Note`,
            value: note,
            inline: false,
          }] : []),
        ],
        footer: { text: "CHOR BAZARplace • Replacement Logs" },
        timestamp: new Date().toISOString(),
      };

      await sendDiscordChannelMessage(logChannelId, { embeds: [logEmbed] }).catch((e) =>
        console.error("[Bot] Failed to send replacement log:", e)
      );
    }

    // Update replacement status to DELIVERED in DB
    if (replacement?.id) {
      await prisma.storeReplacement.update({
        where: { id: replacement.id },
        data: {
          status: StoreReplacementStatus.DELIVERED,
          deliverables: { credentials, note, productName, deliveredAt: new Date().toISOString() },
          resolvedAt: new Date(),
        },
      }).catch((e) => console.error("[Bot] Failed to update replacement status:", e));
    }

    // Confirm in the ticket channel
    const confirmEmbed = new EmbedBuilder()
      .setColor(BOT_COLORS.SUCCESS)
      .setTitle(`${emoji.verified} Replacement Delivered!`)
      .setDescription(
        `Replacement for \`${invoiceId}\` has been delivered.\n\n` +
        `${dmSuccess
          ? `${emoji.verified} Customer has been **DM'd** with the replacement credentials.`
          : `${emoji.alert} **DM failed** — the customer may have DMs disabled. Please share credentials manually in this channel.`
        }`
      )
      .setTimestamp();

    // Disable the deliver button
    const disabledRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId("replace_delivered_done")
        .setLabel("Replacement Delivered ✓")
        .setStyle(ButtonStyle.Success)
        .setDisabled(true)
    );

    await interaction.editReply({
      embeds: [confirmEmbed],
      components: [disabledRow],
    });

    // If DM failed, show credentials in ticket channel as well
    if (!dmSuccess && discordUserId) {
      const textChannel = interaction.channel as TextChannel | null;
      await textChannel?.send({
        content: `${emoji.alert} <@${discordUserId}> — DM delivery failed. Here are your replacement credentials:`,
        embeds: [dmEmbed],
      }).catch(() => null);
    }
  } catch (err) {
    console.error("[Bot] Replacement deliver modal error:", err);
    await interaction.editReply({
      content: `${emoji.error} Failed to deliver replacement. Please try again or contact the developer.`,
    });
  }
}
