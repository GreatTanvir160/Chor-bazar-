import {
  Client,
  Events,
  GatewayIntentBits,
  MessageFlags,
  PartialGuildMember,
  GuildMember,
} from "discord.js";
import { registerCommands } from "./handlers/commands";
import { handleInvoiceCommand, handleInvoiceModalSubmit } from "./handlers/invoice";
import {
  handleSetupPanels,
  handleTicketCreateButton,
  handleTicketSelectMenu,
  handleTicketClose,
  handleTicketClaim,
  handleTicketAddUserCommand,
  handleTicketRemoveUserCommand,
  handleTicketCloseCommand,
  handleTicketDeleteCommand,
  handleTicketClaimCommand,
} from "./handlers/tickets";
import {
  handleReplaceVerifyButton,
  handleReplaceModalSubmit,
  handleApproveReplacementButton,
  handleReplaceDeliverButton,
  handleReplaceDeliverModalSubmit,
} from "./handlers/replace";
import { handleTicketReviewButton } from "./handlers/transcript";
import {
  handleProfileSlashCommand,
  handleProfileTextCommand,
} from "./handlers/profile";
import { handleRestockSlashCommand } from "./handlers/restock";
import { handleSyncRolesCommand } from "./handlers/sync-roles";
import { handleLinkCommand } from "./handlers/link";
import { handleCreditGiveCommand } from "./handlers/credit-give";
import {
  handleEmbedBuilderCommand,
  handleEmbedJsonCommand,
  handleEmbedBuilderButton,
  handleEmbedBuilderModalSubmit,
} from "./handlers/embed-builder";
import { handleAutoRoleCommand } from "./handlers/autorole";
import { assignAutoRole } from "./lib/roles";

const token = process.env.DISCORD_BOT_TOKEN;
const guildId = process.env.DISCORD_GUILD_ID;
const clientId = process.env.DISCORD_CLIENT_ID;

if (!token || !clientId || !guildId) {
  console.warn("[DISCORD BOT] Missing DISCORD_BOT_TOKEN, DISCORD_CLIENT_ID, or DISCORD_GUILD_ID.");
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once(Events.ClientReady, async (readyClient) => {
  console.log(`[DISCORD BOT] Logged in as ${readyClient.user.tag}`);

  if (token && clientId && guildId) {
    try {
      await registerCommands(token, clientId, guildId);
    } catch (error) {
      console.error(
        "[DISCORD BOT] Slash-command registration failed. Verify DISCORD_GUILD_ID and bot permissions:",
        error instanceof Error ? error.message : error
      );
    }
  }
});

// Auto-sync roles when a member updates their Discord profile (avatar, username, nickname, etc.)
client.on(Events.GuildMemberUpdate, async (oldMember: GuildMember | PartialGuildMember, newMember: GuildMember) => {
  try {
    const { syncMemberLevelRole } = await import("./lib/roles");
    const { prisma: botPrisma } = await import("./lib/prisma");

    // Find the discord account linked to this member
    const discordAccount = await botPrisma.account.findFirst({
      where: {
        provider: "discord",
        providerAccountId: newMember.id,
      },
      select: { userId: true },
    });

    if (!discordAccount?.userId) return;

    // Get customer level
    const customer = await botPrisma.storeCustomer.findUnique({
      where: { userId: discordAccount.userId },
      select: { level: true, xp: true },
    });

    if (!customer || customer.level < 1) return;

    // Re-sync their roles based on current DB level
    await syncMemberLevelRole(newMember.guild, newMember, customer.level);
    console.log(`[Bot AutoSync] Re-synced roles for ${newMember.user.tag} after profile update (Level ${customer.level})`);
  } catch (err) {
    console.error("[Bot AutoSync] Error auto-syncing roles on member update:", err);
  }
});

// AutoRole: Automatically grant default "Member" role when a new user joins
client.on(Events.GuildMemberAdd, async (member: GuildMember) => {
  try {
    console.log(`[AutoRole] New member joined: ${member.user.tag} (${member.id})`);
    await assignAutoRole(member);
  } catch (err) {
    console.error("[AutoRole] Error in GuildMemberAdd listener:", err);
  }
});

// Text message command: $profile
client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot) return;

  const content = message.content.trim().toLowerCase();
  if (content === "$profile" || content.startsWith("$profile ")) {
    try {
      await handleProfileTextCommand(message);
    } catch (err) {
      console.error("[Bot] Error handling $profile message:", err);
    }
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    // 1. Slash commands
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName === "invoice") {
        await handleInvoiceCommand(interaction);
      } else if (interaction.commandName === "setup-panels") {
        await handleSetupPanels(interaction);
      } else if (interaction.commandName === "profile") {
        await handleProfileSlashCommand(interaction);
      } else if (interaction.commandName === "restock") {
        await handleRestockSlashCommand(interaction);
      } else if (interaction.commandName === "add") {
        await handleTicketAddUserCommand(interaction);
      } else if (interaction.commandName === "remove") {
        await handleTicketRemoveUserCommand(interaction);
      } else if (interaction.commandName === "close") {
        await handleTicketCloseCommand(interaction);
      } else if (interaction.commandName === "delete") {
        await handleTicketDeleteCommand(interaction);
      } else if (interaction.commandName === "claim") {
        await handleTicketClaimCommand(interaction);
      } else if (interaction.commandName === "sync-roles") {
        await handleSyncRolesCommand(interaction);
      } else if (interaction.commandName === "link") {
        await handleLinkCommand(interaction);
      } else if (interaction.commandName === "credit-give") {
        await handleCreditGiveCommand(interaction);
      } else if (interaction.commandName === "embed-builder") {
        await handleEmbedBuilderCommand(interaction);
      } else if (interaction.commandName === "embed-json") {
        await handleEmbedJsonCommand(interaction);
      } else if (interaction.commandName === "autorole") {
        await handleAutoRoleCommand(interaction);
      }
      return;
    }

    // 2. Modals
    if (interaction.isModalSubmit()) {
      if (interaction.customId === "invoice-confirmation-modal" || interaction.customId === "invoice-confirmation") {
        await handleInvoiceModalSubmit(interaction);
      } else if (interaction.customId === "replace_invoice_modal") {
        await handleReplaceModalSubmit(interaction);
      } else if (interaction.customId.startsWith("replace_deliver_modal_")) {
        await handleReplaceDeliverModalSubmit(interaction);
      } else if (interaction.customId.startsWith("v2_modal_")) {
        await handleEmbedBuilderModalSubmit(interaction);
      }
      return;
    }

    // 3. String Select Menus (Category Dropdowns)
    if (interaction.isStringSelectMenu()) {
      const id = interaction.customId;
      if (id.startsWith("ticket_select_")) {
        await handleTicketSelectMenu(interaction);
      }
      return;
    }

    // 4. Buttons
    if (interaction.isButton()) {
      const id = interaction.customId;

      if (id.startsWith("ticket_create_")) {
        await handleTicketCreateButton(interaction);
      } else if (id === "ticket_close") {
        await handleTicketClose(interaction);
      } else if (id === "ticket_claim") {
        await handleTicketClaim(interaction);
      } else if (id === "ticket_verify_replacement") {
        await handleReplaceVerifyButton(interaction);
      } else if (id.startsWith("approve_replacement_")) {
        await handleApproveReplacementButton(interaction);
      } else if (id.startsWith("replace_deliver_") && !id.startsWith("replace_delivered_done")) {
        await handleReplaceDeliverButton(interaction);
      } else if (id.startsWith("ticket_review_") && !id.startsWith("ticket_review_done_")) {
        await handleTicketReviewButton(interaction);
      } else if (id.startsWith("v2_")) {
        await handleEmbedBuilderButton(interaction);
      }
      return;
    }
  } catch (err) {
    console.error("[DISCORD BOT] Unhandled error during interaction:", err);
    if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: "❌ An unexpected error occurred while processing your request.",
        flags: [MessageFlags.Ephemeral],
      }).catch(() => null);
    }
  }
});

if (token) {
  client.login(token).catch((error) => {
    console.error("Discord bot login failed:", error instanceof Error ? error.message : error);
  });
} else {
  console.warn("[DISCORD BOT] DISCORD_BOT_TOKEN not provided, skipping client.login().");
}

export default client;
