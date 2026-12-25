import {
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType,
} from "discord.js";

export function getBotSlashCommands() {
  return [
    new SlashCommandBuilder()
      .setName("invoice")
      .setDescription("Verify an invoice and view full order and delivery details.")
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
      .toJSON(),

    new SlashCommandBuilder()
      .setName("setup-panels")
      .setDescription("Deploy Support, Purchase, and Replacement ticket panels.")
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
      .toJSON(),

    new SlashCommandBuilder()
      .setName("profile")
      .setDescription("View your CHOR BAZARplace level, rank card, total spent, and past transactions.")
      .addUserOption((option) =>
        option
          .setName("user")
          .setDescription("The user whose profile and XP card you want to view")
          .setRequired(false)
      )
      .toJSON(),

    new SlashCommandBuilder()
      .setName("restock")
      .setDescription("Announce a product restock with the 3-column table and Buy It Now button.")
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
      .addStringOption((option) =>
        option
          .setName("product")
          .setDescription("Product name or slug to restock")
          .setRequired(true)
      )
      .toJSON(),

    new SlashCommandBuilder()
      .setName("add")
      .setDescription("Add a member to the current ticket channel.")
      .addUserOption((option) =>
        option
          .setName("user")
          .setDescription("The user to add to this ticket")
          .setRequired(true)
      )
      .toJSON(),

    new SlashCommandBuilder()
      .setName("remove")
      .setDescription("Remove a member from the current ticket channel.")
      .addUserOption((option) =>
        option
          .setName("user")
          .setDescription("The user to remove from this ticket")
          .setRequired(true)
      )
      .toJSON(),

    new SlashCommandBuilder()
      .setName("close")
      .setDescription("Close the current ticket channel.")
      .addStringOption((option) =>
        option
          .setName("reason")
          .setDescription("Reason for closing the ticket")
          .setRequired(false)
      )
      .toJSON(),

    new SlashCommandBuilder()
      .setName("delete")
      .setDescription("Instantly delete the current ticket channel.")
      .toJSON(),

    new SlashCommandBuilder()
      .setName("claim")
      .setDescription("Claim this ticket to assist the customer.")
      .toJSON(),

    new SlashCommandBuilder()
      .setName("sync-roles")
      .setDescription("Bulk sync milestone level roles for all linked Discord users.")
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
      .toJSON(),

    new SlashCommandBuilder()
      .setName("link")
      .setDescription("Check if your Discord is linked to CHOR BAZARplace, and get the link to connect it.")
      .toJSON(),

    new SlashCommandBuilder()
      .setName("credit-give")
      .setDescription("(Admin) Add store credit (balance) to a linked user's CHOR BAZARplace account.")
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
      .addUserOption((option) =>
        option
          .setName("user")
          .setDescription("The Discord user to give credit to")
          .setRequired(true)
      )
      .addNumberOption((option) =>
        option
          .setName("amount")
          .setDescription("Amount of credit to add (e.g. 5.00 = ৳5.00)")
          .setRequired(true)
          .setMinValue(0.01)
          .setMaxValue(10000)
      )
      .addStringOption((option) =>
        option
          .setName("reason")
          .setDescription("Reason for granting this credit (shown to the user)")
          .setRequired(false)
      )
      .toJSON(),

    new SlashCommandBuilder()
      .setName("embed-builder")
      .setDescription("Interactive Discord Components V2 container and embed builder.")
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
      .addChannelOption((option) =>
        option
          .setName("channel")
          .setDescription("Target channel to post the Components V2 message to")
          .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
          .setRequired(true)
      )
      .addStringOption((option) =>
        option
          .setName("preset")
          .setDescription("Optional initial template preset")
          .setRequired(false)
          .addChoices(
            { name: "Official Links (Red - Exudos Style)", value: "links" },
            { name: "Announcement (Green)", value: "announcement" },
            { name: "Restock Notice (Sky Blue)", value: "restock" },
            { name: "Server Rules (Gold)", value: "rules" },
            { name: "Support Desk (Purple)", value: "support" }
          )
      )
      .toJSON(),

    new SlashCommandBuilder()
      .setName("embed-json")
      .setDescription("Send raw Components V2 JSON payload directly to a channel.")
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
      .addChannelOption((option) =>
        option
          .setName("channel")
          .setDescription("Target channel to send the Components V2 payload to")
          .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
          .setRequired(true)
      )
      .toJSON(),

    new SlashCommandBuilder()
      .setName("autorole")
      .setDescription("Configure or trigger the Member autorole system.")
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
      .addSubcommand((sub) =>
        sub
          .setName("show")
          .setDescription("Show the current autorole configuration and assigned role.")
      )
      .addSubcommand((sub) =>
        sub
          .setName("set")
          .setDescription("Set the role automatically assigned to joining members.")
          .addRoleOption((opt) =>
            opt.setName("role").setDescription("The role to grant to new members").setRequired(true)
          )
      )
      .addSubcommand((sub) =>
        sub
          .setName("sync-all")
          .setDescription("Scan and grant the Member role to all existing server members.")
      )
      .addSubcommand((sub) =>
        sub
          .setName("test")
          .setDescription("Test assigning the Member autorole to yourself or a user.")
          .addUserOption((opt) =>
            opt.setName("user").setDescription("User to test autorole on").setRequired(false)
          )
      )
      .toJSON(),
  ];
}

export async function registerCommands(token: string, clientId: string, guildId: string) {
  const rest = new REST({ version: "10" }).setToken(token);
  const commands = getBotSlashCommands();

  console.log(`[Bot] Registering ${commands.length} application (/) commands for guild ${guildId}...`);
  await rest.put(Routes.applicationGuildCommands(clientId, guildId), {
    body: commands,
  });
  console.log("[Bot] Successfully registered slash commands.");
}
