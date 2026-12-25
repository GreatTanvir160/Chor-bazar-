import { prisma } from "./prisma";
import { sendDiscordChannelMessage, DiscordEmbed } from "./rest";

const COLORS = {
  SUCCESS: 0x22c55e,
  INFO: 0x3b82f6,
  WARNING: 0xf59e0b,
  PURPLE: 0xa855f7,
  GOLD: 0xeab308,
  ERROR: 0xef4444,
};

export async function notifyStockUpdated(params: {
  productId: string;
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
    const productUrl = `${appUrl}/products/${product.slug}`;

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
    let shortTitle = product.title.split(" - ")[0].split(" (")[0].trim();

    let descriptionLines: string[] = [];
    descriptionLines.push(`**${shortTitle}** has just been restocked in the marketplace!`);
    descriptionLines.push("");

    if (variants.length > 0) {
      descriptionLines.push("```");
      descriptionLines.push("Tier / Duration             | Price   | Stock");
      descriptionLines.push("---------------------------------------------");
      for (const v of variants.slice(0, 8)) {
        const nameCol = v.name.slice(0, 26).padEnd(26, " ");
        const priceCol = `৳${(v.price ?? product.price).toFixed(0)}`.padStart(7, " ");
        const stockCol = `${v.stock ?? params.newStock} left`.padStart(9, " ");
        descriptionLines.push(`${nameCol} | ${priceCol} | ${stockCol}`);
      }
      descriptionLines.push("```");
    } else {
      descriptionLines.push(`> **Units Available:** **${params.newStock} in stock**`);
      descriptionLines.push(`> **Base Price:** **৳${product.price.toFixed(0)}**`);
    }

    const embed: DiscordEmbed = {
      title: `⚡ Restock Announcement — ${shortTitle}`,
      url: productUrl,
      description: descriptionLines.join("\n"),
      color: COLORS.SUCCESS,
      fields: [
        {
          name: "🛒 Instant Delivery",
          value: `[**Click here to Purchase on CHOR BAZARplace**](${productUrl})`,
          inline: false,
        },
      ],
      footer: {
        text: "CHOR BAZARplace Automated Restock Feed",
      },
      timestamp: new Date().toISOString(),
    };

    const components = [
      {
        type: 1,
        components: [
          {
            type: 2,
            style: 5,
            label: `Buy ${shortTitle} Now`,
            url: productUrl,
            emoji: { name: "🛒" },
          },
        ],
      },
    ];

    await sendDiscordChannelMessage(channelId, {
      embeds: [embed],
      components,
    });

    console.log(`[Discord Restock] Announced restock for ${product.title} in channel ${channelId}`);
  } catch (err) {
    console.error("[Discord Restock] Failed to send restock notification:", err);
  }
}

