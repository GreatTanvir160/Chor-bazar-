import { EmbedBuilder } from "discord.js";
import { DISCORD_EMOJIS, DISCORD_EMOJI_PARTS, getPaymentMethodEmoji } from "./emojis";

export { DISCORD_EMOJIS, DISCORD_EMOJI_PARTS, getPaymentMethodEmoji };
export const emoji = DISCORD_EMOJIS;

export const BOT_COLORS = {
  PRIMARY: 0x22c55e,  // Solar Emerald Green
  SUCCESS: 0x22c55e,  // Emerald Green
  INFO: 0x3b82f6,     // Blue (transcript/info embeds)
  DANGER: 0x374151,   // Dark Slate (No red)
  PURPLE: 0x22c55e,   // Green
  DARK: 0x18181b,     // Zinc / Dark Charcoal
};

/**
 * Unified Master Ticket Panel Embed matching user reference design:
 * Emerald green accent, top banner, formatted sections for Purchase, Support, Replacement,
 * and custom emojis.
 */
export function buildMasterTicketPanelEmbed(): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(BOT_COLORS.SUCCESS)
    .setImage("attachment://banner.png")
    .setDescription(
      `-## ⠀⠀⠀                     ⠀⠀[Terms of Service](https://solarnodebd.com/terms)       ·       [Browse our shop](https://solarnodebd.com)       ·       [Help Center](https://solarnodebd.com/faq)\n\n` +
      `## ${emoji.cart} Purchase & Request\n` +
      `Buy from ticket, request a product, or ask before you pay.\n` +
      `> - **Buy** — Products with other payment methods\n` +
      `> - **Request** — We try to find the requested product.\n` +
      `> - **Other** — Anything else or general inquiries\n` +
      `-# ${emoji.bkash} ${emoji.nagad} ${emoji.binance} ${emoji.ethereum} ${emoji.usd} ${emoji.card} and more payment methods\n\n` +
      `## ${emoji.message} Support & Help Center\n` +
      `Order has not arrived, a payment did not go through, or something else that requires support.\n` +
      `> - **1.** Choose the category that best matches your issue so we can help you faster\n` +
      `> - **2.** Include your **Invoice ID** (e.g. \`8f3c1a7e94b2d605-1742390812\`) for faster help.\n` +
      `> - **3.** General questions and other requests need **no** Invoice ID — just tell us what happened\n` +
      `-# Picked the wrong one? We will move you, but it is faster if you get it right first time.\n\n` +
      `## ${emoji.ticket} Replacement & Fixes\n` +
      `Invalid, revoked, or not working? We will get you a working one.\n` +
      `> - **1.** Know which product didn’t work — have the product details prepared.\n` +
      `> - **2.** Proof of purchase: provide your **Invoice ID** to verify your order.\n` +
      `> - **3.** No Invoice ID? Open an **Other & Question** support ticket instead.\n` +
      `-# Without an Invoice ID, we cannot verify or replace the original order.`
    )
    .setFooter({
      text: "CHOR BAZARplace • Fast Delivery & 24/7 Assistance",
    });
}

/**
 * Creates legacy panel embed for ticket channels if needed
 */
export function buildPanelEmbed(type: "SUPPORT" | "PURCHASE" | "REPLACE"): EmbedBuilder {
  const embed = new EmbedBuilder().setTimestamp();

  if (type === "SUPPORT") {
    embed
      .setColor(BOT_COLORS.SUCCESS)
      .setTitle(`${emoji.ticket} CHOR BAZARplace Support`)
      .setDescription(
        `Welcome to customer support! Need assistance with an existing order, technical question, or general inquiry?\n\n` +
        `Choose an option from the menu below to connect directly with our support staff.\n\n` +
        `> ${emoji.right} Please be descriptive with your question.\n` +
        `> ${emoji.right} Staff will respond as soon as possible.`
      )
      .setFooter({ text: "CHOR BAZARplace Support Desk" });
  } else if (type === "PURCHASE") {
    embed
      .setColor(BOT_COLORS.SUCCESS)
      .setTitle(`${emoji.cart} CHOR BAZARplace Order Assistance`)
      .setDescription(
        `Having issues with a purchase, custom order, or payment confirmation?\n\n` +
        `Choose an option from the menu below to create a direct channel with our sales team.\n\n` +
        `> ${emoji.right} Have your Transaction Hash or Invoice ID ready if applicable.\n` +
        `> ${emoji.alert} Never send funds directly to unauthorized users.`
      )
      .setFooter({ text: "CHOR BAZARplace Sales Desk" });
  } else {
    embed
      .setColor(BOT_COLORS.SUCCESS)
      .setTitle(`${emoji.gift} Warranty & Replacement Service`)
      .setDescription(
        `Need a warranty replacement for an eligible purchase?\n\n` +
        `Choose an option from the menu below to verify your invoice and start your claim.\n\n` +
        `> ${emoji.verified} All eligible products include a 30-day warranty.\n` +
        `> ${emoji.key} You must provide a valid Invoice ID (e.g. \`SMP-20260915-000001\`).`
      )
      .setFooter({ text: "CHOR BAZARplace Warranty Center" });
  }

  return embed;
}

/**
 * Ticket channel welcome embed with user details, linked account, and order info
 */
export function buildTicketWelcomeEmbed(
  type: "SUPPORT" | "PURCHASE" | "REPLACE",
  userTag: string,
  userId: string,
  categoryReason?: string,
  linkedAccount?: { name: string; email: string } | null,
  recentInvoice?: string | null
): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setColor(BOT_COLORS.SUCCESS)
    .setTitle(`${emoji.ticket} ${type === "PURCHASE" ? "Purchase & Order" : type === "REPLACE" ? "Replacement Claim" : "Support Request"} Ticket`)
    .setDescription(
      `Hello <@${userId}>! Welcome to **CHOR BAZARplace** ${emoji.logo}.\nOur support staff has been notified and will assist you shortly.\n\n` +
      `**Ticket Details:**\n` +
      `> • **User:** \`${userTag}\` (<@${userId}>)\n` +
      `> • **Category:** \`${categoryReason || "General"}\`\n` +
      `> • **Store Account:** ${linkedAccount ? `${emoji.verified} \`${linkedAccount.email}\`` : "*Not linked to store account*"}\n` +
      (recentInvoice ? `> • **Latest Invoice:** \`${recentInvoice}\`\n` : "") +
      `\n` +
      `**Helpful Guidelines:**\n` +
      `• Explain your query or issue with as much detail as possible.\n` +
      `• If referring to a past order, provide your Invoice ID.\n` +
      `• When your request is resolved, staff can close the ticket using the button below.`
    )
    .setTimestamp()
    .setFooter({ text: "CHOR BAZARplace • 24/7 Fast Assistance" });

  return embed;
}

/**
 * Immediate replacement verification prompt embed matching Section 10
 */
export function buildReplacementVerificationEmbed(): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(BOT_COLORS.SUCCESS)
    .setTitle(`${emoji.ticket} 🔄 PURCHASE VERIFICATION`)
    .setDescription(
      `**To request a replacement, please verify your purchase.**\n\n` +
      `Click the **Verify Purchase** button below and enter your **Invoice ID**.\n\n` +
      `> ${emoji.verified} We verify your invoice directly against our store database.\n` +
      `> ${emoji.alert} Warranty replacements require a valid, completed order with active warranty eligibility.`
    )
    .setFooter({ text: "CHOR BAZARplace • Automated Warranty Verification" });
}
