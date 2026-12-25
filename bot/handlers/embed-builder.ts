import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonInteraction,
  ButtonStyle,
  ChannelSelectMenuBuilder,
  ChannelSelectMenuInteraction,
  ChannelType,
  ChatInputCommandInteraction,
  ComponentType,
  MessageFlags,
  ModalBuilder,
  ModalSubmitInteraction,
  PermissionFlagsBits,
  TextInputBuilder,
  TextInputStyle,
} from "discord.js";
import { sendDiscordChannelMessage } from "../lib/rest";
import { DISCORD_EMOJIS } from "../lib/emojis";

export interface V2Button {
  label: string;
  url: string;
}

export interface V2Draft {
  channelId: string;
  accentColor: number; // Decimal (e.g. 0x22c55e)
  title: string;
  subtitle: string;
  body: string;
  footer: string;
  thumbnailUrl: string;
  buttons?: V2Button[];
  buttonLabel?: string;
  buttonUrl?: string;
}

// In-memory drafts per admin user
const userDrafts = new Map<string, V2Draft>();

// Default preset templates
export const V2_PRESETS: Record<string, Partial<V2Draft>> = {
  links: {
    accentColor: 0xef4444, // Crimson Red (exudos style)
    title: "Exudos Market | Official Links",
    subtitle: "Stick with us across all platforms! From our telegram and website find everything through the links below!",
    body: "",
    footer: "",
    thumbnailUrl: "https://solarnodebd.com/logo.png",
    buttons: [
      { label: "Website", url: "https://solarnodebd.com" },
      { label: "Discord", url: "https://discord.gg/solarnode" },
      { label: "Telegram", url: "https://t.me/solarnode" },
      { label: "YouTube", url: "https://youtube.com/@solarnode" },
    ],
  },
  announcement: {
    accentColor: 0x22c55e, // Emerald Green
    title: "📢 Official Announcement",
    subtitle: "Important updates from **CHOR BAZARplace** staff.",
    body: "### What's New:\n> • Instant automatic account delivery is now live 24/7.\n> • We have integrated automated crypto & local payment verification.\n> • Earn store XP on every purchase to unlock exclusive milestone roles!",
    footer: "CHOR BAZARplace • Verified Announcements",
    buttons: [
      { label: "Visit Marketplace", url: "https://solarnodebd.com" },
      { label: "Browse Products", url: "https://solarnodebd.com/products" },
    ],
  },
  restock: {
    accentColor: 0x38bdf8, // Sky Blue
    title: "⚡ Fresh Restock Alert",
    subtitle: "New accounts and subscriptions just landed in stock!",
    body: "### Restocked Items:\n> • **Netflix 4K UHD** — 1M / 3M / 6M Profiles available\n> • **YouTube Premium** — Family Invites & 1 Year Subscriptions\n> • **ChatGPT Plus & Pro** — Instant delivery keys ready\n\n*Grab yours before stock runs out!*",
    footer: "CHOR BAZARplace 〣 Automated Stock Feed",
    buttons: [
      { label: "Buy It Now", url: "https://solarnodebd.com/products" },
    ],
  },
  rules: {
    accentColor: 0xeab308, // Gold
    title: "<:emoji_50:1550033121741643816> CHOR BAZARplace — Server Guidelines",
    subtitle: "<:emoji_39:1550031338214662226> Welcome to CHOR BAZARplace!\nPlease follow these guidelines to keep our community safe, friendly, and trustworthy. Read them before chatting or making a purchase.",
    body:
      "<:56:1549857001612255352> **1. Be Respectful** — Treat everyone with respect. Insults, harassment, provocation, and unnecessary arguments are not allowed. Contact staff if you have an issue.\n" +
      "<:40:1549848628506525846> **2. Keep Chat Clean** — Do not spam messages, send suspicious links, or ping members unnecessarily. Keep conversations appropriate and relevant.\n" +
      "<:emoji_44:1550032205273763951> **3. No Scamming** — Scamming, impersonating staff, submitting fake payment proof, or attempting fraud may result in a permanent ban.\n" +
      "<:31:1549848547015528500> **4. Use the Correct Channels** — Use the appropriate channels for purchases, support, reviews, and general conversations. Open a ticket when you need assistance.\n" +
      "<:34:1549848582876565564> **5. No NSFW Content** — Explicit, adult, harmful, or otherwise inappropriate content is prohibited.\n" +
      "<:54:1549856598862864455> **6. Avoid Unnecessary Staff Pings** — Do not repeatedly ping staff. Open a ticket and wait patiently for a response.\n" +
      "<:emoji_43:1550032147837091870> **7. No Fraudulent Chargebacks** — Fraudulent chargebacks or payment disputes involving successfully delivered orders may result in a permanent blacklist.\n" +
      "<:emoji_49:1550032672879808583> **8. Protect Your Privacy** — Never share passwords, private credentials, phone numbers, or other sensitive personal information publicly.\n" +
      "<:52:1549856912936411247> **9. Follow Discord Rules** — All members must follow Discord TOS and Community Guidelines.\n" +
      "<:emoji_45:1550032305551048704> **10. Respect Staff Decisions** — If you disagree with a decision, open a ticket and explain your concern calmly.\n\n" +
      "<:emoji_39:1550031338214662226> *Thank you for being part of CHOR BAZARplace!*\n" +
      "<:emoji_44:1550032205273763951> *Shop safely, respect everyone, and enjoy your experience.*",
    footer: "CHOR BAZARplace • Terms & Safety",
    buttons: [
      { label: "📜 Read Web Terms", url: "https://solarnodebd.com/terms" },
      { label: "🎫 Open Ticket", url: "https://solarnodebd.com/dashboard" },
    ],
  },
  support: {
    accentColor: 0xa855f7, // Purple
    title: "🛠️ 24/7 Customer Support Desk",
    subtitle: "Need help with an order, replacement, or payment?",
    body: "### How To Get Help:\n> • Have your **Invoice ID** ready for fastest assistance.\n> • Open a ticket in the ticket channel or visit our Web Help Desk.\n> • Our staff typically responds within minutes.\n\n*All purchases backed by our 30-Day Full Replacement Warranty.*",
    footer: "CHOR BAZARplace Customer Care • solarnodebd.com",
    buttons: [
      { label: "Customer Dashboard", url: "https://solarnodebd.com/dashboard" },
      { label: "Help Center", url: "https://solarnodebd.com/faq" },
    ],
  },
};

/**
 * Transforms a draft into Discord Components V2 payload
 */
export function buildComponentsV2Payload(draft: V2Draft): any {
  const containerComponents: any[] = [];

  // 1. Header Section with Title + Subtitle
  const headerContent = draft.subtitle
    ? `## ${draft.title}\n${draft.subtitle}`
    : `## ${draft.title}`;

  const headerSection: any = {
    type: 9, // Section
    components: [
      {
        type: 10, // Text Display
        content: headerContent,
      },
    ],
  };

  if (draft.thumbnailUrl && draft.thumbnailUrl.startsWith("http")) {
    headerSection.accessory = {
      type: 11, // Media / Accessory
      media: {
        url: draft.thumbnailUrl.trim(),
      },
    };
  }

  containerComponents.push(headerSection);

  // 2. Divider & Body Text
  if (draft.body && draft.body.trim()) {
    containerComponents.push({
      type: 14, // Separator
      divider: true,
      spacing: 1,
    });

    containerComponents.push({
      type: 10, // Text Display
      content: draft.body.trim(),
    });
  }

  // 3. Footer Subtext
  if (draft.footer && draft.footer.trim()) {
    containerComponents.push({
      type: 14, // Separator
      divider: false,
      spacing: 1,
    });

    containerComponents.push({
      type: 10, // Text Display
      content: `-# ${draft.footer.trim()}`,
    });
  }

  // 4. Action Row with Link Buttons INSIDE THE CONTAINER (Type 17)
  const buttonsToRender: any[] = [];
  if (draft.buttons && Array.isArray(draft.buttons) && draft.buttons.length > 0) {
    for (const b of draft.buttons) {
      if (b.label && b.url && b.url.startsWith("http")) {
        buttonsToRender.push({
          type: 2, // Button
          style: 5, // Link Button
          label: b.label.trim(),
          url: b.url.trim(),
        });
      }
    }
  } else if (draft.buttonLabel && draft.buttonUrl && draft.buttonUrl.startsWith("http")) {
    buttonsToRender.push({
      type: 2,
      style: 5,
      label: draft.buttonLabel.trim(),
      url: draft.buttonUrl.trim(),
    });
  }

  if (buttonsToRender.length > 0) {
    containerComponents.push({
      type: 14, // Separator
      divider: false,
      spacing: 1,
    });

    // PUSHED INSIDE containerComponents SO BUTTONS ARE ENCLOSED IN THE EMBED BOX!
    containerComponents.push({
      type: 1, // Action Row
      components: buttonsToRender.slice(0, 5), // Discord allows up to 5 buttons per action row
    });
  }

  const payloadComponents: any[] = [
    {
      type: 17, // Container
      accent_color: draft.accentColor,
      components: containerComponents,
    },
  ];

  return {
    flags: 32768, // IS_COMPONENTS_V2
    components: payloadComponents,
  };
}

/**
 * Action rows for the in-Discord interactive editor
 */
function buildEditorControlRows(): ActionRowBuilder<ButtonBuilder>[] {
  const row1 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId("v2_edit_text")
      .setLabel("Edit Text")
      .setEmoji("✏️")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId("v2_edit_color")
      .setLabel("Accent Color")
      .setEmoji("🎨")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("v2_edit_media")
      .setLabel("Set Thumbnail")
      .setEmoji("🖼️")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("v2_edit_button")
      .setLabel("Link Button")
      .setEmoji("🔘")
      .setStyle(ButtonStyle.Secondary)
  );

  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId("v2_load_preset")
      .setLabel("Load Preset")
      .setEmoji("📋")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("v2_view_json")
      .setLabel("View JSON")
      .setEmoji("💻")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("v2_publish")
      .setLabel("Publish To Channel")
      .setEmoji("🚀")
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId("v2_cancel")
      .setLabel("Cancel")
      .setEmoji("✖️")
      .setStyle(ButtonStyle.Danger)
  );

  return [row1, row2];
}

/**
 * Handler for /embed-builder slash command
 */
export async function handleEmbedBuilderCommand(interaction: ChatInputCommandInteraction) {
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
    await interaction.reply({
      content: `${DISCORD_EMOJIS.alert} Only server administrators can use the Components V2 Embed Builder.`,
      flags: [MessageFlags.Ephemeral],
    });
    return;
  }

  const channel = interaction.options.getChannel("channel", true);
  const presetKey = interaction.options.getString("preset") || "announcement";
  const preset = V2_PRESETS[presetKey] || V2_PRESETS.announcement;

  const initialDraft: V2Draft = {
    channelId: channel.id,
    accentColor: preset.accentColor || 0x22c55e,
    title: preset.title || "CHOR BAZARplace Notice",
    subtitle: preset.subtitle || "",
    body: preset.body || "Edit this body text using the buttons below.",
    footer: preset.footer || "CHOR BAZARplace • solarnodebd.com",
    thumbnailUrl: "https://solarnodebd.com/logo.png",
    buttonLabel: preset.buttonLabel || (preset.buttons?.[0]?.label ?? ""),
    buttonUrl: preset.buttonUrl || (preset.buttons?.[0]?.url ?? ""),
    buttons: preset.buttons ? [...preset.buttons] : [],
  };

  userDrafts.set(interaction.user.id, initialDraft);

  const v2Payload = buildComponentsV2Payload(initialDraft);
  const controlRows = buildEditorControlRows();

  await interaction.reply({
    content:
      `### 🛠️ Components V2 Embed Builder\n` +
      `Target Channel: <#${channel.id}>\n` +
      `*Preview of your container layout below:*`,
    flags: [MessageFlags.Ephemeral, 32768],
    components: [...v2Payload.components, ...controlRows],
  });
}

/**
 * Handler for /embed-json slash command (Raw V2 JSON sender)
 */
export async function handleEmbedJsonCommand(interaction: ChatInputCommandInteraction) {
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
    await interaction.reply({
      content: `${DISCORD_EMOJIS.alert} Only server administrators can use this command.`,
      flags: [MessageFlags.Ephemeral],
    });
    return;
  }

  const channel = interaction.options.getChannel("channel", true);

  const modal = new ModalBuilder()
    .setCustomId(`v2_modal_raw_json_${channel.id}`)
    .setTitle("Send Raw Components V2 JSON");

  const jsonInput = new TextInputBuilder()
    .setCustomId("raw_json")
    .setLabel("Components V2 JSON Payload")
    .setPlaceholder('{\n  "flags": 32768,\n  "components": [\n    {\n      "type": 17,\n      "accent_color": 2278750,\n      "components": [...]\n    }\n  ]\n}')
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setMaxLength(4000);

  modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(jsonInput));
  await interaction.showModal(modal);
}

/**
 * Handle Buttons clicked inside the interactive builder
 */
export async function handleEmbedBuilderButton(interaction: ButtonInteraction) {
  const customId = interaction.customId;
  const draft = userDrafts.get(interaction.user.id);

  if (!draft) {
    await interaction.reply({
      content: "❌ Your builder session expired. Please run `/embed-builder` again.",
      flags: [MessageFlags.Ephemeral],
    });
    return;
  }

  // 1. Edit Text Modal
  if (customId === "v2_edit_text") {
    const modal = new ModalBuilder()
      .setCustomId("v2_modal_text")
      .setTitle("Edit Container Text & Content");

    const titleInput = new TextInputBuilder()
      .setCustomId("title")
      .setLabel("Container Title (Heading)")
      .setValue(draft.title.slice(0, 100))
      .setStyle(TextInputStyle.Short)
      .setRequired(true)
      .setMaxLength(100);

    const subtitleInput = new TextInputBuilder()
      .setCustomId("subtitle")
      .setLabel("Subtitle / Intro (Optional)")
      .setValue(draft.subtitle.slice(0, 200))
      .setStyle(TextInputStyle.Short)
      .setRequired(false)
      .setMaxLength(200);

    const bodyInput = new TextInputBuilder()
      .setCustomId("body")
      .setLabel("Body Markdown Text")
      .setValue(draft.body.slice(0, 3000))
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true)
      .setMaxLength(3000);

    const footerInput = new TextInputBuilder()
      .setCustomId("footer")
      .setLabel("Footer Subtext (Optional)")
      .setValue(draft.footer.slice(0, 150))
      .setStyle(TextInputStyle.Short)
      .setRequired(false)
      .setMaxLength(150);

    modal.addComponents(
      new ActionRowBuilder<TextInputBuilder>().addComponents(titleInput),
      new ActionRowBuilder<TextInputBuilder>().addComponents(subtitleInput),
      new ActionRowBuilder<TextInputBuilder>().addComponents(bodyInput),
      new ActionRowBuilder<TextInputBuilder>().addComponents(footerInput)
    );

    await interaction.showModal(modal);
    return;
  }

  // 2. Edit Color Modal
  if (customId === "v2_edit_color") {
    const modal = new ModalBuilder()
      .setCustomId("v2_modal_color")
      .setTitle("Change Container Accent Color");

    const hexString = "#" + draft.accentColor.toString(16).padStart(6, "0");
    const colorInput = new TextInputBuilder()
      .setCustomId("color")
      .setLabel("Hex Color Code or Preset Name")
      .setPlaceholder("#22c55e, #38bdf8, #ef4444, #eab308, #a855f7")
      .setValue(hexString)
      .setStyle(TextInputStyle.Short)
      .setRequired(true)
      .setMaxLength(30);

    modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(colorInput));
    await interaction.showModal(modal);
    return;
  }

  // 3. Edit Thumbnail Modal
  if (customId === "v2_edit_media") {
    const modal = new ModalBuilder()
      .setCustomId("v2_modal_media")
      .setTitle("Set Container Accessory Thumbnail");

    const urlInput = new TextInputBuilder()
      .setCustomId("thumbnailUrl")
      .setLabel("Thumbnail Image URL (PNG/JPG)")
      .setPlaceholder("https://solarnodebd.com/netflix.png (or leave blank to remove)")
      .setValue(draft.thumbnailUrl || "")
      .setStyle(TextInputStyle.Short)
      .setRequired(false)
      .setMaxLength(500);

    modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(urlInput));
    await interaction.showModal(modal);
    return;
  }

  // 4. Edit Buttons Modal (Inside Container)
  if (customId === "v2_edit_button") {
    const modal = new ModalBuilder()
      .setCustomId("v2_modal_button")
      .setTitle("Buttons Inside Embed (Max 5)");

    let currentButtonsText = "";
    if (draft.buttons && draft.buttons.length > 0) {
      currentButtonsText = draft.buttons.map((b) => `${b.label} | ${b.url}`).join("\n");
    } else if (draft.buttonLabel && draft.buttonUrl) {
      currentButtonsText = `${draft.buttonLabel} | ${draft.buttonUrl}`;
    }

    const buttonsInput = new TextInputBuilder()
      .setCustomId("buttonsList")
      .setLabel("Buttons (One per line: Label | URL)")
      .setPlaceholder(
        "Website | https://solarnodebd.com\nDiscord | https://discord.gg/invite\nTelegram | https://t.me/solarnode\nYouTube | https://youtube.com"
      )
      .setValue(currentButtonsText)
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(false)
      .setMaxLength(1000);

    modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(buttonsInput));
    await interaction.showModal(modal);
    return;
  }

  // 5. Presets Cycle
  if (customId === "v2_load_preset") {
    const keys = Object.keys(V2_PRESETS);
    const currentIndex = keys.findIndex(
      (k) => V2_PRESETS[k].title === draft.title
    );
    const nextKey = keys[(currentIndex + 1) % keys.length];
    const preset = V2_PRESETS[nextKey];

    draft.accentColor = preset.accentColor || draft.accentColor;
    draft.title = preset.title || draft.title;
    draft.subtitle = preset.subtitle || "";
    draft.body = preset.body || "";
    draft.footer = preset.footer || "";
    draft.thumbnailUrl = preset.thumbnailUrl || draft.thumbnailUrl;
    draft.buttons = preset.buttons ? [...preset.buttons] : [];
    draft.buttonLabel = preset.buttonLabel || (preset.buttons?.[0]?.label ?? "");
    draft.buttonUrl = preset.buttonUrl || (preset.buttons?.[0]?.url ?? "");

    const v2Payload = buildComponentsV2Payload(draft);
    const controlRows = buildEditorControlRows();

    await interaction.update({
      content:
        `### 🛠️ Components V2 Embed Builder\n` +
        `Loaded Preset: **${nextKey.toUpperCase()}** • Target Channel: <#${draft.channelId}>\n` +
        `*Preview updated below (Buttons are nested inside the embed container):*`,
      flags: [MessageFlags.Ephemeral, 32768],
      components: [...v2Payload.components, ...controlRows],
    });
    return;
  }

  // 6. View Raw JSON
  if (customId === "v2_view_json") {
    const v2Payload = buildComponentsV2Payload(draft);
    const jsonStr = JSON.stringify(v2Payload, null, 2);

    await interaction.reply({
      content: `### 💻 Components V2 Raw JSON Payload\n\`\`\`json\n${jsonStr.slice(0, 1900)}\n\`\`\``,
      flags: [MessageFlags.Ephemeral],
    });
    return;
  }

  // 7. Publish To Channel
  if (customId === "v2_publish") {
    await interaction.deferUpdate();

    const v2Payload = buildComponentsV2Payload(draft);
    const res = await sendDiscordChannelMessage(draft.channelId, v2Payload);

    if (res.success) {
      userDrafts.delete(interaction.user.id);
      await interaction.editReply({
        content: `✅ **Components V2 Message Successfully Published!**\nPublished to <#${draft.channelId}> with Message ID: \`${res.messageId || "N/A"}\``,
        components: [],
      });
    } else {
      await interaction.followUp({
        content: `❌ **Failed to publish to channel:** ${res.error || "Unknown REST error."}`,
        flags: [MessageFlags.Ephemeral],
      });
    }
    return;
  }

  // 8. Cancel
  if (customId === "v2_cancel") {
    userDrafts.delete(interaction.user.id);
    await interaction.update({
      content: "✖️ Components V2 builder session cancelled.",
      components: [],
    });
    return;
  }
}

/**
 * Handle Modals submitted in the builder
 */
export async function handleEmbedBuilderModalSubmit(interaction: ModalSubmitInteraction) {
  const customId = interaction.customId;

  // Raw JSON direct modal
  if (customId.startsWith("v2_modal_raw_json_")) {
    const targetChannelId = customId.replace("v2_modal_raw_json_", "");
    const rawJson = interaction.fields.getTextInputValue("raw_json");

    try {
      const parsed = JSON.parse(rawJson);
      // Ensure flags: 32768 is set
      parsed.flags = 32768;

      await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });
      const res = await sendDiscordChannelMessage(targetChannelId, parsed);

      if (res.success) {
        await interaction.editReply({
          content: `✅ **Raw Components V2 Message successfully sent to <#${targetChannelId}>!**`,
        });
      } else {
        await interaction.editReply({
          content: `❌ **Failed to send:** ${res.error || "Discord rejected the payload."}`,
        });
      }
    } catch (err: any) {
      await interaction.reply({
        content: `❌ **Invalid JSON Format:** ${err.message}`,
        flags: [MessageFlags.Ephemeral],
      });
    }
    return;
  }

  const draft = userDrafts.get(interaction.user.id);
  if (!draft) {
    await interaction.reply({
      content: "❌ Your builder session expired. Please run `/embed-builder` again.",
      flags: [MessageFlags.Ephemeral],
    });
    return;
  }

  // Text modal
  if (customId === "v2_modal_text") {
    draft.title = interaction.fields.getTextInputValue("title") || draft.title;
    draft.subtitle = interaction.fields.getTextInputValue("subtitle") || "";
    draft.body = interaction.fields.getTextInputValue("body") || draft.body;
    draft.footer = interaction.fields.getTextInputValue("footer") || "";
  }

  // Color modal
  if (customId === "v2_modal_color") {
    const input = interaction.fields.getTextInputValue("color").trim().toLowerCase();
    if (input === "green" || input === "emerald") {
      draft.accentColor = 0x22c55e;
    } else if (input === "blue" || input === "sky") {
      draft.accentColor = 0x38bdf8;
    } else if (input === "red" || input === "crimson") {
      draft.accentColor = 0xef4444;
    } else if (input === "gold" || input === "amber") {
      draft.accentColor = 0xeab308;
    } else if (input === "purple") {
      draft.accentColor = 0xa855f7;
    } else {
      const cleanHex = input.replace("#", "");
      const parsed = parseInt(cleanHex, 16);
      if (!isNaN(parsed)) {
        draft.accentColor = parsed;
      }
    }
  }

  // Media modal
  if (customId === "v2_modal_media") {
    const url = interaction.fields.getTextInputValue("thumbnailUrl").trim();
    draft.thumbnailUrl = url;
  }

  // Button modal (supports multiple buttons: Label | URL)
  if (customId === "v2_modal_button") {
    const raw = interaction.fields.getTextInputValue("buttonsList") || "";
    const parsedButtons: V2Button[] = [];
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const parts = trimmed.split("|");
      if (parts.length >= 2) {
        const label = parts[0].trim();
        const url = parts.slice(1).join("|").trim();
        if (label && url.startsWith("http")) {
          parsedButtons.push({ label, url });
        }
      }
    }
    draft.buttons = parsedButtons;
    if (parsedButtons.length > 0) {
      draft.buttonLabel = parsedButtons[0].label;
      draft.buttonUrl = parsedButtons[0].url;
    } else {
      draft.buttonLabel = "";
      draft.buttonUrl = "";
    }
  }

  // Re-render the interactive preview with controls
  const v2Payload = buildComponentsV2Payload(draft);
  const controlRows = buildEditorControlRows();

  await interaction.update({
    content:
      `### 🛠️ Components V2 Embed Builder\n` +
      `Target Channel: <#${draft.channelId}>\n` +
      `*Preview of your updated container layout below:*`,
    flags: [MessageFlags.Ephemeral, 32768],
    components: [...v2Payload.components, ...controlRows],
  });
}

