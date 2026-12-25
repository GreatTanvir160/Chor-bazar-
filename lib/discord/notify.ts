import { prisma } from "@/lib/prisma";
import {
  sendDiscordChannelMessage,
  sendDiscordDirectMessage,
  syncGuildMemberMilestoneRole,
  DiscordEmbed,
} from "@/lib/discord/rest";
import { DISCORD_EMOJIS, getPaymentMethodEmoji } from "@/lib/discord/emojis";

// Color constants for embeds
const COLORS = {
  SUCCESS: 0x22c55e, // Green
  INFO: 0x3b82f6,    // Blue
  WARNING: 0xf59e0b, // Amber
  PURPLE: 0xa855f7,  // Purple
  GOLD: 0xeab308,    // Gold
  ERROR: 0xef4444,   // Red
};

import fs from "fs";
import path from "path";

// Known thumbnail image mappings in public folder
const PUBLIC_THUMBNAIL_MAP: Record<string, string> = {
  // Streaming & OTT
  disney: "/disney+.png",
  netflix: "/netflix.png",
  youtube: "/ytpremium.png",
  ytpremium: "/ytpremium.png",
  prime: "/prime.png",
  amazon: "/prime.png",
  crunchyroll: "/cruncyroll.png",
  cruncy: "/cruncyroll.png",
  hbo: "/hbomax.png",
  max: "/hbomax.png",
  hulu: "/hulu.png",
  apple: "/appletv.png",
  appletv: "/appletv.png",
  zee5: "/zee5.png",
  zee: "/zee5.png",
  sonyliv: "/sonylib.png",
  sonylib: "/sonylib.png",
  sony: "/sonylib.png",
  mubi: "/mubi.png",
  hotstar: "/jiohoster.png",
  jio: "/jiohoster.png",
  dzan: "/dzan.png",
  dazn: "/dzan.png",
  // AI Tools
  chatgpt: "/chatgpt+.png",
  gpt: "/chatgpt+.png",
  gemini: "/gemini.png",
  cursor: "/cursor.png",
  // Software & Productivity
  canva: "/canva.png",
  adobe: "/adove.png",
  adove: "/adove.png",
  microsoft: "/microsoft.png",
  office: "/microsoft.png",
  nord: "/nord.png",
  vpn: "/nord.png",
  spotify: "/music.png",
  music: "/music.png",
  steam: "/steam.png",
  valorant: "/valorant.png",
  tiktok: "/tktok.png",
  tktok: "/tktok.png",
  pixi: "/pixi.png",
  windows: "/windows.png",
  grammarly: "/grammly.png",
  grammly: "/grammly.png",
  elementor: "/elemantor.png",
  elemantor: "/elemantor.png",
  zoom: "/zoom.png",
};

/**
 * Resolve product thumbnail image to an absolute public URL.
 * Falls back to known public images based on product slug/title.
 */
function resolveProductImageUrl(rawImage: string | null | undefined, slug?: string, title?: string): string | undefined {
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://solarnodebd.com").replace(/\/+$/, "");

  let imagePath = rawImage?.trim();

  // If no image is provided, find matching thumbnail in public folder by slug or title keyword
  if (!imagePath && (slug || title)) {
    const key = (slug || title || "").toLowerCase();
    for (const [k, v] of Object.entries(PUBLIC_THUMBNAIL_MAP)) {
      if (key.includes(k)) {
        imagePath = v;
        break;
      }
    }
  }

  if (!imagePath) return undefined;

  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }

  return `${appUrl}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
}

/**
 * Resolve product image to a local file buffer for Discord attachment upload
 * This ensures images always show up even if the site is on localhost.
 */
function resolveProductLocalImage(rawImage: string | null | undefined, slug?: string, title?: string): { buffer: Buffer; filename: string } | null {
  try {
    let relPath = rawImage?.trim();
    if (!relPath && (slug || title)) {
      const key = (slug || title || "").toLowerCase();
      for (const [k, v] of Object.entries(PUBLIC_THUMBNAIL_MAP)) {
        if (key.includes(k)) {
          relPath = v;
          break;
        }
      }
    }

    if (!relPath || relPath.startsWith("http://") || relPath.startsWith("https://")) {
      return null;
    }

    const clean = relPath.replace(/^\/+/, "");
    const fullPath = path.join(process.cwd(), "public", clean);
    if (fs.existsSync(fullPath)) {
      return {
        buffer: fs.readFileSync(fullPath),
        filename: path.basename(fullPath),
      };
    }
  } catch (err) {
    console.error("[Discord Notify] Failed to read local product image:", err);
  }
  return null;
}

/**
 * Record and verify event idempotency in DiscordEvent table
 */
async function claimDiscordEvent(eventType: string, entityId: string): Promise<boolean> {
  try {
    const existing = await prisma.discordEvent.findUnique({
      where: {
        eventType_entityId: { eventType, entityId },
      },
    });

    if (existing && existing.status === "SENT") {
      return false; // Already sent
    }

    await prisma.discordEvent.upsert({
      where: {
        eventType_entityId: { eventType, entityId },
      },
      update: {
        status: "PROCESSING",
      },
      create: {
        eventType,
        entityId,
        status: "PROCESSING",
      },
    });

    return true;
  } catch (error) {
    console.error(`[Discord Notify] Error checking event claim for ${eventType}:${entityId}:`, error);
    // Proceed anyway so notifications aren't completely blocked
    return true;
  }
}

async function markDiscordEventSuccess(eventType: string, entityId: string, discordMessageId?: string) {
  try {
    await prisma.discordEvent.update({
      where: {
        eventType_entityId: { eventType, entityId },
      },
      data: {
        status: "SENT",
        discordMessageId: discordMessageId ?? null,
        processedAt: new Date(),
        error: null,
      },
    });
  } catch {
    // Ignore update failures
  }
}

async function markDiscordEventFailure(eventType: string, entityId: string, error: string) {
  try {
    await prisma.discordEvent.update({
      where: {
        eventType_entityId: { eventType, entityId },
      },
      data: {
        status: "FAILED",
        processedAt: new Date(),
        error,
      },
    });
  } catch {
    // Ignore update failures
  }
}

/**
 * Notify purchase completed to both Public Visitor Sale Log and Confidential Admin Sale Log
 */
export async function notifyPurchaseCompleted(orderId: string): Promise<void> {
  const publicChannelId =
    process.env.DISCORD_PUBLIC_PURCHASE_CHANNEL_ID ||
    process.env.DISCORD_PURCHASE_CHANNEL_ID ||
    "1550036286356848761"; // #sale-log
  const adminChannelId =
    process.env.DISCORD_ADMIN_PURCHASE_CHANNEL_ID ||
    process.env.DISCORD_PAYMENT_LOG_CHANNEL_ID ||
    "1550036686879326228"; // #payment-log

  const shouldSend = await claimDiscordEvent("PURCHASE_COMPLETED", orderId);
  if (!shouldSend) return;

  try {
    const order = await prisma.storeOrder.findUnique({
      where: { id: orderId },
      include: {
        customer: true,
        items: true,
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    });

    if (!order) {
      await markDiscordEventFailure("PURCHASE_COMPLETED", orderId, "Order not found");
      return;
    }

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://solarnodebd.com").replace(/\/+$/, "");
    const adminUrl = (process.env.NEXT_PUBLIC_ADMIN_URL || "https://dash.solarnodebd.com").replace(/\/+$/, "");

    // Fetch invoice access token
    const invoice = await prisma.storeInvoice.findUnique({
      where: { orderId: order.id },
      select: { accessToken: true, invoiceId: true },
    });
    const invoiceUrl = invoice?.accessToken ? `${appUrl}/invoice/${invoice.accessToken}` : `${appUrl}/invoice/${order.invoiceId}`;

    // Lookup linked Discord account for customer
    let discordAccount: { providerAccountId: string; username?: string | null } | null = null;
    if (order.customer.userId) {
      const user = await prisma.user.findUnique({
        where: { id: order.customer.userId },
        include: { accounts: { where: { provider: "discord" } } },
      });
      if (user?.accounts && user.accounts.length > 0) {
        discordAccount = {
          providerAccountId: user.accounts[0].providerAccountId,
          username: user.accounts[0].username,
        };
      }
    }

    // Check if customer had a Discord ticket if not linked on web account
    if (!discordAccount) {
      const ticket = await prisma.discordTicket.findFirst({
        where: { customerId: order.customer.id },
        orderBy: { createdAt: "desc" },
      });
      if (ticket?.discordUserId) {
        discordAccount = { providerAccountId: ticket.discordUserId, username: null };
      }
    }

    // Format customer display for public visitor vs admin
    const publicCustomer = discordAccount?.providerAccountId
      ? `<@${discordAccount.providerAccountId}> (Discord Linked)`
      : order.customer.name
      ? `${order.customer.name.slice(0, 3)}*** (Verified Customer)`
      : "Verified Customer";

    const adminCustomerDiscord = discordAccount?.providerAccountId
      ? `<@${discordAccount.providerAccountId}> (ID: \`${discordAccount.providerAccountId}\`${discordAccount.username ? ` • @${discordAccount.username}` : ""})`
      : "*No Discord account linked*";

    // Format payment info
    const latestPayment = order.payments[0];
    const payEmoji = getPaymentMethodEmoji(latestPayment?.method);

    // Wallet balance audit details if paid with store credit
    let walletAudit = "";
    if (latestPayment?.method === "balance" || latestPayment?.method === "credit") {
      try {
        const creditTx = await prisma.creditTransaction.findFirst({
          where: { reason: { contains: order.invoiceId } },
          orderBy: { createdAt: "desc" },
        });
        if (creditTx) {
          walletAudit = `\n• **Wallet Audit:** Prev: ৳${creditTx.previousBalance.toFixed(2)} ➔ Deducted: ৳${Math.abs(creditTx.amount).toFixed(2)} ➔ New: ৳${creditTx.newBalance.toFixed(2)}`;
        }
      } catch {
        // Ignore credit transaction fetch error
      }
    }

    // First product image thumbnail
    let thumbnailUrl: string | undefined;
    if (order.items[0]) {
      const firstProduct = order.items[0].productId
        ? await prisma.product.findUnique({
            where: { id: order.items[0].productId },
            select: { image: true, slug: true, title: true },
          })
        : await prisma.product.findFirst({
            where: { title: order.items[0].productName },
            select: { image: true, slug: true, title: true },
          });

      thumbnailUrl = resolveProductImageUrl(
        firstProduct?.image,
        firstProduct?.slug,
        firstProduct?.title || order.items[0].productName
      );
    }

    // Public items summary (safe, no creds)
    const publicItems = order.items
      .map((item) => `• **${item.productName}**${item.variantName ? ` (${item.variantName})` : ""} × ${item.quantity}`)
      .join("\n") || "Digital Subscription";

    // Admin items summary with prices
    const adminItems = order.items
      .map(
        (item) =>
          `• **${item.productName}**${item.variantName ? ` (${item.variantName})` : ""} × ${item.quantity} — ${order.currency} ${item.lineTotal.toFixed(2)}`
      )
      .join("\n") || "No items recorded";

    // Format delivered accounts / license keys for Admin
    const deliveredKeysFormatted = order.items
      .map((item) => {
        const keys = Array.isArray(item.deliverables) && item.deliverables.length > 0
          ? (item.deliverables as string[]).map((d) => `  ${d}`).join("\n")
          : "  ⚠️ Manual Fulfillment Pending (No automated stock keys)";
        return `• **${item.productName}**:\n\`\`\`\n${keys}\n\`\`\``;
      })
      .join("\n\n");

    // ==========================================
    // 1. VISITOR SALE LOG (Components V2 + Custom Emojis)
    // ==========================================
    const visitorPayload: any = {
      flags: 32768, // IS_COMPONENTS_V2
      components: [
        {
          type: 17, // Container
          accent_color: COLORS.SUCCESS,
          components: [
            {
              type: 9, // Section with accessory
              components: [
                {
                  type: 10,
                  content: `## ${DISCORD_EMOJIS.cart} Verified Purchase Completed!\n${DISCORD_EMOJIS.verified} A customer has completed an order on **CHOR BAZARplace**! ✨`,
                },
              ],
              ...(thumbnailUrl
                ? {
                    accessory: {
                      type: 11,
                      media: {
                        url: thumbnailUrl,
                      },
                    },
                  }
                : {}),
            },
            {
              type: 14,
              divider: true,
              spacing: 1,
            },
            {
              type: 10,
              content: `### ${DISCORD_EMOJIS.product} Product Details:\n${publicItems.slice(0, 1000)}`,
            },
            {
              type: 14,
              divider: true,
              spacing: 1,
            },
            {
              type: 10,
              content: `${DISCORD_EMOJIS.price} **Total Paid:** **${order.currency} ${order.total.toFixed(2)}**\n${DISCORD_EMOJIS.discord} **Customer:** ${publicCustomer}\n${DISCORD_EMOJIS.wifi} **Delivery:** ${DISCORD_EMOJIS.tick} Instant Automated Delivery\n${DISCORD_EMOJIS.key} **Warranty:** 30-Day Full Replacement Guarantee`,
            },
            {
              type: 14,
              divider: true,
              spacing: 1,
            },
            {
              type: 10,
              content: `${DISCORD_EMOJIS.like} Leave a vouch in <#1550035388859416617> to earn bonus store XP! ${DISCORD_EMOJIS.rocket}`,
            },
            {
              type: 14,
              divider: false,
              spacing: 1,
            },
            {
              type: 10,
              content: "-# CHOR BAZARplace • Verified Purchase Feed • solarnodebd.com",
            },
          ],
        },
        {
          type: 1, // ActionRow
          components: [
            {
              type: 2, // Button
              style: 5, // Link
              label: "Browse Marketplace",
              url: `${appUrl}/products`,
            },
            {
              type: 2,
              style: 5,
              label: "Community Reviews",
              url: `${appUrl}/#reviews`,
            },
          ],
        },
      ],
    };

    // ==========================================
    // 2. ADMIN SALE LOG (Components V2 + Custom Emojis)
    // ==========================================
    const adminPayload: any = {
      flags: 32768, // IS_COMPONENTS_V2
      components: [
        {
          type: 17, // Container
          accent_color: COLORS.PURPLE,
          components: [
            {
              type: 9, // Section with accessory
              components: [
                {
                  type: 10,
                  content: `## ${DISCORD_EMOJIS.application} [ADMIN] Order & Account Delivery Log\n**Order Number:** \`${order.orderNumber}\` • **Invoice:** \`${order.invoiceId}\` • **Status:** \`${order.status}\``,
                },
              ],
              ...(thumbnailUrl
                ? {
                    accessory: {
                      type: 11,
                      media: {
                        url: thumbnailUrl,
                      },
                    },
                  }
                : {}),
            },
            {
              type: 14,
              divider: true,
              spacing: 1,
            },
            {
              type: 10,
              content: `### ${DISCORD_EMOJIS.monitor} Customer Information:\n• **Name:** ${order.customer.name}\n• **Email:** \`${order.customer.email}\`\n• **User ID:** \`${order.customer.userId || "Guest"}\`\n• **Discord:** ${adminCustomerDiscord}${order.customer.phone ? `\n• **Phone:** \`${order.customer.phone}\`` : ""}`,
            },
            {
              type: 14,
              divider: true,
              spacing: 1,
            },
            {
              type: 10,
              content: `### ${DISCORD_EMOJIS.card} Payment & Financials:\n• **Method:** ${payEmoji} **${latestPayment?.method || "Unknown"}** (${latestPayment?.status || "PAID"})\n• **Total Paid:** **${order.currency} ${order.total.toFixed(2)}**\n• **Tx ID:** \`${latestPayment?.transactionId || "N/A"}\`${walletAudit}${order.xpAwarded > 0 ? `\n• **XP Awarded:** ${DISCORD_EMOJIS.rocket} +${order.xpAwarded} XP` : ""}`,
            },
            {
              type: 14,
              divider: true,
              spacing: 1,
            },
            {
              type: 10,
              content: `### ${DISCORD_EMOJIS.product} Items Purchased:\n${adminItems.slice(0, 1000)}`,
            },
            {
              type: 14,
              divider: true,
              spacing: 1,
            },
            {
              type: 10,
              content: `### ${DISCORD_EMOJIS.key} Delivered Account Details (Stock Keys):\n${deliveredKeysFormatted.slice(0, 1024)}`,
            },
            {
              type: 14,
              divider: true,
              spacing: 1,
            },
            {
              type: 10,
              content: `[${DISCORD_EMOJIS.link} View Customer Invoice](${invoiceUrl}) • [${DISCORD_EMOJIS.monitor} Admin Dashboard](${adminUrl}/dashboard)\n-# CHOR BAZARplace Staff Audit Log • Confidential`,
            },
          ],
        },
        {
          type: 1, // ActionRow
          components: [
            {
              type: 2,
              style: 5,
              label: "View Customer Invoice",
              url: invoiceUrl,
            },
            {
              type: 2,
              style: 5,
              label: "Admin Dashboard",
              url: `${adminUrl}/dashboard`,
            },
          ],
        },
      ],
    };

    // Send to Public Visitor Channel
    let publicRes: any = null;
    if (publicChannelId) {
      publicRes = await sendDiscordChannelMessage(publicChannelId, visitorPayload);
    }

    // Send to Admin Confidential Channel
    if (adminChannelId && adminChannelId !== publicChannelId) {
      await sendDiscordChannelMessage(adminChannelId, adminPayload);
    }

    if (publicRes?.success) {
      await markDiscordEventSuccess("PURCHASE_COMPLETED", orderId, publicRes.messageId);
    } else {
      await markDiscordEventFailure("PURCHASE_COMPLETED", orderId, publicRes?.error || "Logged to Discord");
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[Discord Notify] Failed to send purchase completed notification:", error);
    await markDiscordEventFailure("PURCHASE_COMPLETED", orderId, msg);
  }
}

/**
 * Notify approved review to Discord review channel
 */
export async function notifyReviewApproved(reviewId: string): Promise<void> {
  const channelId = process.env.DISCORD_REVIEW_CHANNEL_ID;
  if (!channelId) {
    console.warn("[Discord Notify] DISCORD_REVIEW_CHANNEL_ID is not set.");
    return;
  }

  const shouldSend = await claimDiscordEvent("REVIEW_APPROVED", reviewId);
  if (!shouldSend) return;

  try {
    const review = await prisma.storeReview.findUnique({
      where: { id: reviewId },
      include: {
        customer: true,
      },
    });

    if (!review) {
      await markDiscordEventFailure("REVIEW_APPROVED", reviewId, "Review not found");
      return;
    }

    // Look up product title and image from Product model
    const product = await prisma.product.findUnique({
      where: { id: review.productId },
      select: { title: true, slug: true, image: true },
    });

    const reviewThumbnailUrl = resolveProductImageUrl(product?.image, product?.slug, product?.title);
    const starIcons = "⭐".repeat(Math.max(1, Math.min(5, review.rating)));

    const localImg = resolveProductLocalImage(product?.image, product?.slug, product?.title);
    const attachmentFilename = localImg ? `review-${review.id}.png` : undefined;
    const thumbnailMediaUrl = localImg
      ? `attachment://${attachmentFilename}`
      : reviewThumbnailUrl;

    const v2Payload: any = {
      flags: 32768, // IS_COMPONENTS_V2
      components: [
        {
          type: 17, // Container
          accent_color: COLORS.GOLD,
          components: [
            {
              type: 9, // Section
              components: [
                {
                  type: 10,
                  content: `## ${DISCORD_EMOJIS.like} New Customer Review!\n${DISCORD_EMOJIS.product} **Product:** **${product ? product.title : "CHOR BAZARplace Product"}**\n${DISCORD_EMOJIS.monitor} **Customer:** ${review.customer.name}\n${DISCORD_EMOJIS.verified} **Rating:** ${starIcons} (${review.rating}/5)`,
                },
              ],
              ...(thumbnailMediaUrl
                ? {
                    accessory: {
                      type: 11,
                      media: {
                        url: thumbnailMediaUrl,
                      },
                    },
                  }
                : {}),
            },
            {
              type: 14,
              divider: true,
              spacing: 1,
            },
            {
              type: 10,
              content: `> ${review.body.replace(/\n/g, "\n> ")}`.slice(0, 1024),
            },
            {
              type: 14,
              divider: false,
              spacing: 1,
            },
            {
              type: 10,
              content: "-# CHOR BAZARplace • Verified Reviews",
            },
          ],
        },
      ],
    };

    if (localImg && attachmentFilename) {
      v2Payload.attachments = [
        {
          id: 0,
          filename: attachmentFilename,
        },
      ];
      v2Payload.files = [
        {
          buffer: localImg.buffer,
          filename: attachmentFilename,
          contentType: "image/png",
        },
      ];
    }

    const res = await sendDiscordChannelMessage(channelId, v2Payload);
    if (res.success) {
      await markDiscordEventSuccess("REVIEW_APPROVED", reviewId, res.messageId);
    } else {
      await markDiscordEventFailure("REVIEW_APPROVED", reviewId, res.error || "Unknown REST error");
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[Discord Notify] Failed to send review notification:", error);
    await markDiscordEventFailure("REVIEW_APPROVED", reviewId, msg);
  }
}

/**
 * Notify stock change to Discord stock channel
 */
export async function notifyStockUpdated(params: {
  productId: string;
  productName: string;
  variantName?: string | null;
  previousStock: number;
  newStock: number;
  updatedBy?: string;
}): Promise<void> {
  const channelId = process.env.DISCORD_STOCK_CHANNEL_ID;
  if (!channelId) {
    console.warn("[Discord Notify] DISCORD_STOCK_CHANNEL_ID is not set.");
    return;
  }

  try {
    const product = await prisma.product.findUnique({
      where: { id: params.productId },
      select: {
        id: true,
        title: true,
        slug: true,
        price: true,
        stock: true,
        image: true,
        details: true,
      },
    });

    if (!product) {
      console.warn(`[Discord Notify] Product ${params.productId} not found for restock announcement.`);
      return;
    }

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://solarnodebd.com").replace(/\/+$/, "");
    const productUrl = `${appUrl}/product/${product.slug}`;

    // Compute display image URL (ensure absolute URL, falling back to public folder images)
    const imageUrl = resolveProductImageUrl(product.image, product.slug, product.title);

    // Extract variants if available in details.variants
    interface VariantData {
      id?: string;
      name: string;
      price?: number;
      stock?: number;
    }

    const details = (product.details && typeof product.details === "object" && !Array.isArray(product.details)
      ? (product.details as Record<string, unknown>)
      : {}) as Record<string, unknown>;

    const variants = Array.isArray(details.variants) ? (details.variants as VariantData[]) : [];

    // Clean brand/short title: e.g. "Disney+ Premium (4K UHD) - 12 Months" -> "Disney+"
    let shortTitle = product.title.split(" - ")[0].split(" (")[0].trim();
    if (!shortTitle) shortTitle = product.title;

    const isOutOfStock = params.newStock <= 0;
    const title = isOutOfStock ? `${shortTitle} Out of Stock` : `${shortTitle} Restocked`;
    const description = isOutOfStock
      ? `**${shortTitle}** has **sold out** — stay tuned for the next restock.`
      : `**${shortTitle}** is **back in stock** — secure yours before it sells out again.`;

    // Build the formatted table lines
    const productLines: string[] = [];
    const priceLines: string[] = [];
    const stockLines: string[] = [];

    if (variants.length > 0) {
      for (const v of variants) {
        productLines.push(v.name || shortTitle);
        priceLines.push(`$${(v.price ?? product.price).toFixed(2)}`);
        stockLines.push(String(v.stock ?? params.newStock));
      }
    } else {
      productLines.push(params.variantName || shortTitle);
      priceLines.push(`$${product.price.toFixed(2)}`);
      stockLines.push(String(params.newStock));
    }

    // Format aligned code block
    const tableRows = productLines
      .map((p, i) => {
        const pPad = p.padEnd(25, " ");
        const prPad = priceLines[i].padEnd(10, " ");
        const st = stockLines[i];
        return `${pPad}${prPad}${st}`;
      })
      .join("\n");

    // Check for local image file attachment
    const localImg = resolveProductLocalImage(product.image, product.slug, product.title);
    const attachmentFilename = localImg ? `product-${product.slug || "thumb"}.png` : undefined;
    const thumbnailMediaUrl = localImg
      ? `attachment://${attachmentFilename}`
      : imageUrl;

    // Format fields with exact 3-column layout matching screenshot
    const embed: DiscordEmbed = {
      title,
      description,
      color: 0xd32f2f, // Crimson red accent border
      timestamp: new Date().toISOString(),
      image: thumbnailMediaUrl ? { url: thumbnailMediaUrl } : undefined,
      fields: [
        {
          name: `${DISCORD_EMOJIS.product} Product`,
          value: `\`\`\`\n${productLines.join("\n")}\n\`\`\``,
          inline: true,
        },
        {
          name: `${DISCORD_EMOJIS.price} Price`,
          value: `\`\`\`\n${priceLines.join("\n")}\n\`\`\``,
          inline: true,
        },
        {
          name: `${DISCORD_EMOJIS.card} Stock`,
          value: `\`\`\`\n${stockLines.join("\n")}\n\`\`\``,
          inline: true,
        },
      ],
      footer: {
        text: "CHOR BAZARplace 〣 Restock",
      },
    };

    const payload: any = {
      embeds: [embed],
      components: [
        {
          type: 1, // ActionRow
          components: [
            {
              type: 2, // Button
              style: 5, // Link
              label: "Buy it now!",
              url: productUrl,
            },
          ],
        },
      ],
    };

    if (localImg && attachmentFilename) {
      payload.attachments = [
        {
          id: 0,
          filename: attachmentFilename,
        },
      ];
      payload.files = [
        {
          buffer: localImg.buffer,
          filename: attachmentFilename,
          contentType: "image/png",
        },
      ];
    }

    await sendDiscordChannelMessage(channelId, payload);
  } catch (error) {
    console.error("[Discord Notify] Failed to send stock update notification:", error);
  }
}

/**
 * Notify customer level up (via DM if linked, and optional staff notification)
 */
export async function notifyLevelUp(params: {
  customerId: string;
  customerName: string;
  newLevel: number;
  totalXp: number;
  xpEarned: number;
}): Promise<void> {
  try {
    const customer = await prisma.storeCustomer.findUnique({
      where: { id: params.customerId },
      select: { userId: true },
    });

    if (customer?.userId) {
      // Check if user has linked Discord account
      const discordAccount = await prisma.account.findFirst({
        where: {
          userId: customer.userId,
          provider: "discord",
        },
      });

      if (discordAccount?.providerAccountId) {
        const guildId = process.env.DISCORD_GUILD_ID;
        let roleSyncResult: { success: boolean; roleName?: string; milestoneAwarded?: number | null } | null = null;

        if (guildId) {
          roleSyncResult = await syncGuildMemberMilestoneRole(
            guildId,
            discordAccount.providerAccountId,
            params.newLevel
          );
        }

        const roleText = roleSyncResult?.roleName
          ? `\n\n🎉 **Role Unlocked:** You have been awarded the **${roleSyncResult.roleName}** role in the Discord server!`
          : "";

        const dmEmbed: DiscordEmbed = {
          title: `${DISCORD_EMOJIS.rocket} Level Up on CHOR BAZARplace!`,
          description: `Congratulations **${params.customerName}**! You've achieved **Level ${params.newLevel}**!${roleText}`,
          color: COLORS.PURPLE,
          fields: [
            {
              name: `${DISCORD_EMOJIS.light} XP Gained`,
              value: `+${params.xpEarned} XP`,
              inline: true,
            },
            {
              name: `${DISCORD_EMOJIS.rocket} Total XP`,
              value: `${params.totalXp} XP`,
              inline: true,
            },
            {
              name: `${DISCORD_EMOJIS.verified} Tier Level`,
              value: `Level ${params.newLevel}${roleSyncResult?.roleName ? ` (${roleSyncResult.roleName})` : ""}`,
              inline: true,
            },
          ],
          footer: {
            text: "CHOR BAZARplace Rewards",
          },
        };

        await sendDiscordDirectMessage(discordAccount.providerAccountId, { embeds: [dmEmbed] });
      }
    }
  } catch (error) {
    console.error("[Discord Notify] Failed to send level-up DM and sync role:", error);
  }
}
