/**
 * Discord Components V2 Ticket Panel Builder
 *
 * Implements Discord's Components V2 system (Flags: 32768)
 * - Media Gallery (Type 12) for top banner poster
 * - Text Display (Type 10) for headers and markdown descriptions
 * - Container (Type 17) with emerald green accent bar (accent_color: 0x22c55e)
 * - Action Row (Type 1) with String Select Menu (Type 3) embedded INSIDE each container
 *
 * Uses verified emerald green emojis belonging to the CHOR BAZARplace server
 * so they render properly as icons on all Discord clients.
 */

import { DISCORD_EMOJIS, DISCORD_EMOJI_PARTS } from "./emojis";

const ACCENT_GREEN = 0x22c55e;
const emoji = DISCORD_EMOJIS;

// Component Types
export const COMPONENT_TYPE = {
  ACTION_ROW: 1,
  STRING_SELECT: 3,
  TEXT_DISPLAY: 10,
  MEDIA_GALLERY: 12,
  SEPARATOR: 14,
  CONTAINER: 17,
} as const;

/**
 * Builds the complete 3-panel ticket system using Discord Components V2 exclusively
 */
export function buildMasterTicketPanelV2(hasBannerFile: boolean = true): any[] {
  const components: any[] = [];

  // 1. Media Gallery (Top Poster Banner)
  if (hasBannerFile) {
    components.push({
      type: COMPONENT_TYPE.MEDIA_GALLERY,
      items: [
        {
          media: {
            url: "attachment://banner.png",
          },
          description: "CHOR BAZARplace Banner",
        },
      ],
    });
  }

  // 2. Links Bar (clean subtext format)
  components.push({
    type: COMPONENT_TYPE.TEXT_DISPLAY,
    content:
      "-# ⠀⠀⠀                     ⠀⠀[Terms of Service](https://solarnodebd.com/terms)       ·       [Browse our shop](https://solarnodebd.com)       ·       [Help Center](https://solarnodebd.com/faq)",
  });

  // 3. Panel 1: Purchase & Request Container
  components.push({
    type: COMPONENT_TYPE.CONTAINER,
    accent_color: ACCENT_GREEN,
    components: [
      {
        type: COMPONENT_TYPE.TEXT_DISPLAY,
        content:
          `## ${emoji.cart} Purchase & Request\n` +
          `Buy from ticket, request a product, or ask before you pay.\n` +
          `> - **Buy** — Products with other payment methods\n` +
          `> - **Request** — We try to find the requested product.\n` +
          `> - **Other** — Anything else or general inquiries\n` +
          `-# ${emoji.bkash} ${emoji.nagad} ${emoji.binance} ${emoji.ethereum} ${emoji.usd} ${emoji.card} and more payment methods`,
      },
      {
        type: COMPONENT_TYPE.ACTION_ROW,
        components: [
          {
            type: COMPONENT_TYPE.STRING_SELECT,
            custom_id: "ticket_select_purchase",
            placeholder: "Select a purchase category",
            options: [
              {
                label: "Product Purchase",
                description: "Purchase products with alternative payment methods",
                value: "purchase_product",
                emoji: { name: DISCORD_EMOJI_PARTS.cart.name, id: DISCORD_EMOJI_PARTS.cart.id },
              },
              {
                label: "Payment Questions",
                description: "Payment methods, rates, or transaction guidance",
                value: "purchase_payment_questions",
                emoji: { name: DISCORD_EMOJI_PARTS.link.name, id: DISCORD_EMOJI_PARTS.link.id },
              },
              {
                label: "Product Request",
                description: "Request a custom product or specific software/subscription",
                value: "purchase_product_request",
                emoji: { name: DISCORD_EMOJI_PARTS.gift.name, id: DISCORD_EMOJI_PARTS.gift.id },
              },
              {
                label: "Other Purchase Question",
                description: "General pre-purchase questions or bulk order inquiries",
                value: "purchase_other",
                emoji: { name: DISCORD_EMOJI_PARTS.ticket.name, id: DISCORD_EMOJI_PARTS.ticket.id },
              },
            ],
          },
        ],
      },
    ],
  });

  // 4. Panel 2: Support & Help Center Container
  components.push({
    type: COMPONENT_TYPE.CONTAINER,
    accent_color: ACCENT_GREEN,
    components: [
      {
        type: COMPONENT_TYPE.TEXT_DISPLAY,
        content:
          `## ${emoji.message} Support & Help Center\n` +
          `Order has not arrived, a payment did not go through, or something else that requires support.\n` +
          `> - **1.** Choose the category that best matches your issue so we can help you faster\n` +
          `> - **2.** Include your **Invoice ID** (e.g. \`8f3c1a7e94b2d605-1742390812\`) for faster help.\n` +
          `> - **3.** General questions and other requests need **no** Invoice ID — just tell us what happened\n` +
          `-# Picked the wrong one? We will move you, but it is faster if you get it right first time.`,
      },
      {
        type: COMPONENT_TYPE.ACTION_ROW,
        components: [
          {
            type: COMPONENT_TYPE.STRING_SELECT,
            custom_id: "ticket_select_support",
            placeholder: "Select a support category",
            options: [
              {
                label: "Order Not Received",
                description: "Order completed but credentials not received",
                value: "support_order_not_received",
                emoji: { name: DISCORD_EMOJI_PARTS.ticket.name, id: DISCORD_EMOJI_PARTS.ticket.id },
              },
              {
                label: "Payment Issue",
                description: "Transaction pending, failed, or under review",
                value: "support_payment_issue",
                emoji: { name: DISCORD_EMOJI_PARTS.delete.name, id: DISCORD_EMOJI_PARTS.delete.id },
              },
              {
                label: "Account Issue",
                description: "Problems logging in or accessing your website account",
                value: "support_account_issue",
                emoji: { name: DISCORD_EMOJI_PARTS.link.name, id: DISCORD_EMOJI_PARTS.link.id },
              },
              {
                label: "General Support",
                description: "General inquiries, help, or guidance",
                value: "support_general",
                emoji: { name: DISCORD_EMOJI_PARTS.verified.name, id: DISCORD_EMOJI_PARTS.verified.id },
              },
              {
                label: "Other Support",
                description: "Anything else that requires support assistance",
                value: "support_other",
                emoji: { name: DISCORD_EMOJI_PARTS.ticket.name, id: DISCORD_EMOJI_PARTS.ticket.id },
              },
            ],
          },
        ],
      },
    ],
  });

  // 5. Panel 3: Replacement & Fixes Container
  components.push({
    type: COMPONENT_TYPE.CONTAINER,
    accent_color: ACCENT_GREEN,
    components: [
      {
        type: COMPONENT_TYPE.TEXT_DISPLAY,
        content:
          `## ${emoji.ticket} Replacement & Fixes\n` +
          `Invalid, revoked, or not working? We will get you a working one.\n` +
          `> - **1.** Know which product didn’t work — have the product details prepared.\n` +
          `> - **2.** Proof of purchase: provide your **Invoice ID** to verify your order.\n` +
          `> - **3.** No Invoice ID? Open an **Other & Question** support ticket instead.\n` +
          `-# Without an Invoice ID, we cannot verify or replace the original order.`,
      },
      {
        type: COMPONENT_TYPE.ACTION_ROW,
        components: [
          {
            type: COMPONENT_TYPE.STRING_SELECT,
            custom_id: "ticket_select_replace",
            placeholder: "Select a replacement category",
            options: [
              {
                label: "Product Not Working",
                description: "Delivered product is not functioning properly",
                value: "replace_not_working",
                emoji: { name: DISCORD_EMOJI_PARTS.delete.name, id: DISCORD_EMOJI_PARTS.delete.id },
              },
              {
                label: "Invalid Product / Login",
                description: "Credentials incorrect upon delivery",
                value: "replace_invalid_product",
                emoji: { name: DISCORD_EMOJI_PARTS.delete.name, id: DISCORD_EMOJI_PARTS.delete.id },
              },
              {
                label: "Revoked Product",
                description: "Subscription revoked before warranty period expired",
                value: "replace_revoked_product",
                emoji: { name: DISCORD_EMOJI_PARTS.verified.name, id: DISCORD_EMOJI_PARTS.verified.id },
              },
              {
                label: "Replacement Request",
                description: "General warranty replacement inquiry with Invoice ID",
                value: "replace_request",
                emoji: { name: DISCORD_EMOJI_PARTS.ticket.name, id: DISCORD_EMOJI_PARTS.ticket.id },
              },
              {
                label: "Other Replacement Issue",
                description: "Any other replacement or warranty fix needed",
                value: "replace_other",
                emoji: { name: DISCORD_EMOJI_PARTS.ticket.name, id: DISCORD_EMOJI_PARTS.ticket.id },
              },
            ],
          },
        ],
      },
    ],
  });

  return components;
}
