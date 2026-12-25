import { ChatInputCommandInteraction, PermissionFlagsBits, MessageFlags } from "discord.js";
import { prisma } from "../lib/prisma";
import { notifyStockUpdated } from "../lib/notify";
import { emoji } from "../lib/embeds";

export async function handleRestockSlashCommand(interaction: ChatInputCommandInteraction) {
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
    await interaction.reply({
      content: `${emoji.alert} Only administrators can trigger restock announcements.`,
      flags: [MessageFlags.Ephemeral],
    });
    return;
  }

  await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

  const query = interaction.options.getString("product", true).trim();

  try {
    // Find matching product by slug or title
    const product = await prisma.product.findFirst({
      where: {
        OR: [
          { slug: { equals: query, mode: "insensitive" } },
          { title: { contains: query, mode: "insensitive" } },
        ],
      },
      select: {
        id: true,
        title: true,
        stock: true,
      },
    });

    if (!product) {
      await interaction.editReply({
        content: `${emoji.error} Could not find a product matching "${query}". Check your product title or slug.`,
      });
      return;
    }

    const channelId = process.env.DISCORD_STOCK_CHANNEL_ID;
    if (!channelId) {
      await interaction.editReply({
        content: `${emoji.alert} \`DISCORD_STOCK_CHANNEL_ID\` is not configured in \`.env\`.`,
      });
      return;
    }

    await notifyStockUpdated({
      productId: product.id,
      productName: product.title,
      previousStock: 0,
      newStock: product.stock,
      updatedBy: interaction.user.tag,
    });

    await interaction.editReply({
      content: `${emoji.verified} Restock announcement for **${product.title}** has been published to <#${channelId}>!`,
    });
  } catch (error) {
    console.error("[Bot] Error executing /restock command:", error);
    await interaction.editReply({
      content: `${emoji.error} An error occurred while publishing the restock announcement.`,
    });
  }
}
