import {
  Guild,
  OverwriteResolvable,
  PermissionFlagsBits,
} from "discord.js";

export function getTicketChannelOverwrites(
  guild: Guild,
  userId: string,
  botUserId: string
): OverwriteResolvable[] {
  const supportRoleId = process.env.DISCORD_SUPPORT_ROLE_ID;
  const adminRoleId = process.env.DISCORD_ADMIN_ROLE_ID;

  const overwrites: OverwriteResolvable[] = [
    // Deny @everyone
    {
      id: guild.roles.everyone.id,
      deny: [PermissionFlagsBits.ViewChannel],
    },
    // Allow the user who opened the ticket
    {
      id: userId,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.EmbedLinks,
      ],
    },
    // Allow the bot itself
    {
      id: botUserId,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ManageChannels,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.EmbedLinks,
        PermissionFlagsBits.AttachFiles,
      ],
    },
  ];

  if (supportRoleId && supportRoleId.trim()) {
    overwrites.push({
      id: supportRoleId.trim(),
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.EmbedLinks,
      ],
    });
  }

  if (adminRoleId && adminRoleId.trim()) {
    overwrites.push({
      id: adminRoleId.trim(),
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.EmbedLinks,
        PermissionFlagsBits.ManageChannels,
      ],
    });
  }

  return overwrites;
}
