import {
  ActionRowBuilder,
  ButtonInteraction,
  ChatInputCommandInteraction,
  ModalBuilder,
  ModalSubmitInteraction,
  PermissionFlagsBits,
  MessageFlags,
  TextInputBuilder,
  TextInputStyle,
  EmbedBuilder,
} from "discord.js";
import { emoji, BOT_COLORS, getPaymentMethodEmoji } from "../lib/embeds";

const apiUrl = process.env.DISCORD_BOT_API_URL || "http://localhost:3000";
const apiSecret = process.env.DISCORD_BOT_API_SECRET;

export async function handleInvoiceCommand(interaction: ChatInputCommandInteraction) {
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
    await interaction.reply({
      content: `${emoji.alert} Only Discord administrators or support staff can verify invoices.`,
      flags: [MessageFlags.Ephemeral],
    });
    return;
  }

  const modal = new ModalBuilder()
    .setCustomId("invoice-confirmation-modal")
    .setTitle("Verify Purchase Invoice");

  const invoiceInput = new TextInputBuilder()
    .setCustomId("invoiceId")
    .setLabel("Invoice ID")
    .setPlaceholder("SMP-20260915-000001")
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(80);

  modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(invoiceInput));
  await interaction.showModal(modal);
}

export async function handleInvoiceModalSubmit(interaction: ModalSubmitInteraction) {
  if (interaction.customId !== "invoice-confirmation-modal") return;
  await interaction.deferReply();

  const invoiceId = interaction.fields.getTextInputValue("invoiceId").trim();

  try {
    const response = await fetch(`${apiUrl}/api/discord/invoice/verify`, {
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

    const result = (await response.json()) as {
      ok: boolean;
      message?: string;
      invoice?: {
        invoiceId: string;
        orderNumber: string;
        customer: { name: string; email: string };
        products: Array<{
          name: string;
          variant: string | null;
          quantity: number;
          amount: number;
          deliveryStatus: string;
          deliverables: string[];
        }>;
        amount: number;
        currency: string;
        payment: { method: string; status: string; transactionId: string | null };
        orderStatus: string;
        purchaseDate: string;
        deliveryStatus: string;
        replacement: { eligible: boolean; reason: string; replacementStatus?: string };
      };
    };

    if (!response.ok || !result.ok || !result.invoice) {
      await interaction.editReply({
        content: `${emoji.error} ${result.message || "Invoice could not be verified."}`,
      });
      return;
    }

    const inv = result.invoice;
    const isCompleted = inv.orderStatus === "COMPLETED";
    const payEmoji = getPaymentMethodEmoji(inv.payment.method);

    const embed = new EmbedBuilder()
      .setColor(isCompleted ? BOT_COLORS.SUCCESS : BOT_COLORS.PRIMARY)
      .setTitle(`${emoji.logo} Invoice Verified: ${inv.invoiceId}`)
      .setDescription(
        `**Order Number:** \`${inv.orderNumber}\`\n` +
        `**Status:** \`${inv.orderStatus}\` • **Delivery:** \`${inv.deliveryStatus}\``
      )
      .addFields(
        {
          name: `${emoji.monitor} Customer Details`,
          value: `> Name: **${inv.customer.name}**\n> Email: \`${inv.customer.email}\``,
          inline: true,
        },
        {
          name: `${emoji.card} Payment Info`,
          value: `> Method: ${payEmoji} **${inv.payment.method}**\n> Status: **${inv.payment.status}**\n> Tx: \`${inv.payment.transactionId || "N/A"}\``,
          inline: true,
        },
        {
          name: `${emoji.dollar} Total Amount`,
          value: `> **${inv.currency} ${inv.amount.toFixed(2)}**\n> Date: <t:${Math.floor(new Date(inv.purchaseDate).getTime() / 1000)}:R>`,
          inline: true,
        },
        {
          name: `${emoji.product} Products Purchased`,
          value: inv.products
            .map(
              (p) =>
                `> ${emoji.right} **${p.name}**${p.variant ? ` (${p.variant})` : ""} × ${p.quantity} — **${inv.currency} ${p.amount.toFixed(2)}**`
            )
            .join("\n")
            .slice(0, 1024) || "No products",
          inline: false,
        },
        {
          name: `${emoji.key} Deliverables Received`,
          value: inv.products
            .map((p) => {
              const header = `**${p.name}${p.variant ? ` (${p.variant})` : ""}**`;
              const items = p.deliverables.length > 0 ? p.deliverables.map((d) => `\`${d}\``).join("\n") : "_No deliverables attached_";
              return `${header}\n${items}`;
            })
            .join("\n\n")
            .slice(0, 1024) || "None",
          inline: false,
        },
        {
          name: `${emoji.ticket} Warranty / Replacement`,
          value: inv.replacement.eligible
            ? `${emoji.verified} **Eligible for replacement** (within 30-day warranty)`
            : `${emoji.error} **Ineligible:** ${inv.replacement.reason}`,
          inline: false,
        }
      )
      .setFooter({ text: "CHOR BAZARplace Invoice System" })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error("[Bot] Invoice verification failed:", error);
    await interaction.editReply({
      content: "❌ An error occurred while contacting the website verification service.",
    });
  }
}
