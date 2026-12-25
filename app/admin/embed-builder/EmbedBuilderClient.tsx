"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Sparkles,
  Send,
  Copy,
  Check,
  Code2,
  Eye,
  Hash,
  Palette,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  FileText,
  Link as LinkIcon,
  Image as ImageIcon,
  CheckCircle2,
} from "lucide-react";

interface DiscordChannel {
  id: string;
  name: string;
  type: number;
}

interface EmbedPreset {
  name: string;
  accentColor: string;
  title: string;
  subtitle: string;
  body: string;
  footer: string;
  thumbnailUrl: string;
  buttons: Array<{ label: string; url: string }>;
}

const PRESETS: Record<string, EmbedPreset> = {
  links: {
    name: "🌐 Official Links (Exudos Style)",
    accentColor: "#ef4444",
    title: "Exudos Market | Official Links",
    subtitle: "Stick with us across all platforms! From our telegram and website find everything through the links below!",
    body: "",
    footer: "",
    thumbnailUrl: "https://solarnodebd.com/logo.png",
    buttons: [
      { label: "🌐 Website", url: "https://solarnodebd.com" },
      { label: "👾 Discord", url: "https://discord.gg/solarnode" },
      { label: "✈️ Telegram", url: "https://t.me/solarnodebd" },
      { label: "▶️ YouTube", url: "https://youtube.com/@solarnode" },
    ],
  },
  announcement: {
    name: "📢 Official Announcement",
    accentColor: "#22c55e",
    title: "Official Announcement",
    subtitle: "Important service update for all CHOR BAZARplace customers.",
    body: "### What's New:\n> • Instant automatic account delivery is now live 24/7.\n> • We have integrated automated crypto & local payment verification.\n> • Earn store XP on every purchase to unlock exclusive milestone roles!",
    footer: "CHOR BAZARplace • Verified Announcements",
    thumbnailUrl: "https://solarnodebd.com/logo.png",
    buttons: [
      { label: "Visit Store", url: "https://solarnodebd.com" },
      { label: "Browse Products", url: "https://solarnodebd.com/products" },
    ],
  },
  restock: {
    name: "⚡ Restock Alert",
    accentColor: "#38bdf8",
    title: "Fresh Restock Alert!",
    subtitle: "New accounts and subscriptions just landed in stock.",
    body: "### Newly Available:\n> • **Netflix 4K UHD** — 1M / 3M / 6M Profiles\n> • **YouTube Premium** — 1 Year & Family Invites\n> • **ChatGPT Plus & Pro** — Instant delivery keys ready\n\n*All purchases backed by our 30-Day Full Replacement Warranty.*",
    footer: "CHOR BAZARplace 〣 Automated Stock Feed",
    thumbnailUrl: "https://solarnodebd.com/logo.png",
    buttons: [
      { label: "Buy It Now", url: "https://solarnodebd.com/products" },
      { label: "Reviews", url: "https://solarnodebd.com/#reviews" },
    ],
  },
  rules: {
    name: "📜 Server Guidelines & Rules",
    accentColor: "#eab308",
    title: "<:emoji_50:1550033121741643816> CHOR BAZARplace — Server Guidelines",
    subtitle: "<:emoji_39:1550031338214662226> Welcome to CHOR BAZARplace!\nPlease follow these guidelines to keep our community safe, friendly, and trustworthy. Read them before chatting or making a purchase.",
    body:
      "<:56:1549857001612255352> **1. Be Respectful** — Treat everyone with respect. Insults, harassment, and unnecessary arguments are not allowed.\n" +
      "<:40:1549848628506525846> **2. Keep Chat Clean** — Do not spam messages, send suspicious links, or ping members unnecessarily.\n" +
      "<:emoji_44:1550032205273763951> **3. No Scamming** — Scamming, impersonating staff, or attempting fraud results in a permanent ban.\n" +
      "<:31:1549848547015528500> **4. Use Correct Channels** — Open a ticket when you need assistance or want to purchase.\n" +
      "<:34:1549848582876565564> **5. No NSFW Content** — Explicit, adult, harmful, or inappropriate content is prohibited.\n" +
      "<:54:1549856598862864455> **6. Avoid Staff Pings** — Open a ticket and wait patiently for a response.\n" +
      "<:emoji_43:1550032147837091870> **7. No Fraudulent Chargebacks** — False payment disputes result in a permanent blacklist.\n" +
      "<:emoji_49:1550032672879808583> **8. Protect Your Privacy** — Never share passwords or private credentials publicly.\n" +
      "<:52:1549856912936411247> **9. Follow Discord Rules** — Comply with Discord TOS and Community Guidelines.\n" +
      "<:emoji_45:1550032305551048704> **10. Respect Staff Decisions** — Open a ticket to appeal instead of arguing publicly.\n\n" +
      "<:emoji_39:1550031338214662226> *Thank you for being part of CHOR BAZARplace!*\n" +
      "<:emoji_44:1550032205273763951> *Shop safely, respect everyone, and enjoy your experience.*",
    footer: "CHOR BAZARplace • Terms & Safety",
    thumbnailUrl: "https://solarnodebd.com/logo.png",
    buttons: [
      { label: "📜 Read Web Terms", url: "https://solarnodebd.com/terms" },
      { label: "🎫 Open Ticket", url: "https://solarnodebd.com/dashboard" },
    ],
  },
  support: {
    name: "🛠️ Support Desk",
    accentColor: "#a855f7",
    title: "24/7 Customer Support Desk",
    subtitle: "Need help with an order, replacement, or payment?",
    body: "### How To Get Help:\n> • Have your **Invoice ID** ready for fastest assistance.\n> • Open a ticket in the ticket channel or visit our Web Help Desk.\n> • Our staff typically responds within minutes.\n\n*All purchases backed by our 30-Day Full Replacement Warranty.*",
    footer: "CHOR BAZARplace Customer Care • solarnodebd.com",
    thumbnailUrl: "https://solarnodebd.com/logo.png",
    buttons: [
      { label: "Customer Portal", url: "https://solarnodebd.com/dashboard" },
      { label: "Help Center", url: "https://solarnodebd.com/faq" },
    ],
  },
};

const COLOR_PALETTE = [
  { name: "Crimson Red", hex: "#ef4444" },
  { name: "Emerald Green", hex: "#22c55e" },
  { name: "Sky Blue", hex: "#38bdf8" },
  { name: "Gold / Amber", hex: "#eab308" },
  { name: "Royal Purple", hex: "#a855f7" },
  { name: "Vercel Dark", hex: "#1e293b" },
];

export default function EmbedBuilderClient() {
  const [channels, setChannels] = useState<DiscordChannel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<string>("");
  const [loadingChannels, setLoadingChannels] = useState(true);

  // Form states (Defaults to Official Links / Exudos Style)
  const [accentColor, setAccentColor] = useState("#ef4444");
  const [title, setTitle] = useState("Exudos Market | Official Links");
  const [subtitle, setSubtitle] = useState(
    "Stick with us across all platforms! From our telegram and website find everything through the links below!"
  );
  const [body, setBody] = useState("");
  const [footer, setFooter] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("https://solarnodebd.com/logo.png");
  const [buttons, setButtons] = useState<Array<{ label: string; url: string }>>([
    { label: "🌐 Website", url: "https://solarnodebd.com" },
    { label: "👾 Discord", url: "https://discord.gg/solarnode" },
    { label: "✈️ Telegram", url: "https://t.me/solarnodebd" },
    { label: "▶️ YouTube", url: "https://youtube.com/@solarnode" },
  ]);

  // Status & Mode
  const [mode, setMode] = useState<"visual" | "json">("visual");
  const [rawJson, setRawJson] = useState("");
  const [sending, setSending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Load Channels
  useEffect(() => {
    fetch("/api/admin/discord/channels")
      .then((r) => r.json())
      .then((d) => {
        if (d.channels && d.channels.length > 0) {
          setChannels(d.channels);
          setSelectedChannel(d.channels[0].id);
        }
      })
      .catch((e) => console.error("Failed to load discord channels:", e))
      .finally(() => setLoadingChannels(false));
  }, []);

  // Compute Decimal Color
  const decimalColor = useMemo(() => {
    const clean = accentColor.replace("#", "");
    const parsed = parseInt(clean, 16);
    return isNaN(parsed) ? 0xef4444 : parsed;
  }, [accentColor]);

  // Build Payload (BUTTONS ARE NESTED INSIDE THE CONTAINER)
  const payload = useMemo(() => {
    const containerComponents: any[] = [];

    // Header Section (Type 9)
    const headerContent = subtitle ? `## ${title}\n${subtitle}` : `## ${title}`;
    const headerSection: any = {
      type: 9,
      components: [{ type: 10, content: headerContent }],
    };

    if (thumbnailUrl && thumbnailUrl.startsWith("http")) {
      headerSection.accessory = {
        type: 11,
        media: { url: thumbnailUrl.trim() },
      };
    }
    containerComponents.push(headerSection);

    // Body (Type 10)
    if (body.trim()) {
      containerComponents.push({
        type: 14,
        divider: true,
        spacing: 1,
      });
      containerComponents.push({
        type: 10,
        content: body.trim(),
      });
    }

    // Footer (Type 10 with -#)
    if (footer.trim()) {
      containerComponents.push({
        type: 14,
        divider: false,
        spacing: 1,
      });
      containerComponents.push({
        type: 10,
        content: `-# ${footer.trim()}`,
      });
    }

    // Action Row Link Buttons (Type 1 with Type 2 Buttons)
    // NOTE: PUSHED DIRECTLY INSIDE containerComponents SO BUTTONS SIT INSIDE THE EMBED BOX!
    const validButtons = buttons
      .filter((b) => b.label.trim() && b.url.trim().startsWith("http"))
      .slice(0, 5);

    if (validButtons.length > 0) {
      containerComponents.push({
        type: 14,
        divider: false,
        spacing: 1,
      });
      containerComponents.push({
        type: 1, // Action Row
        components: validButtons.map((b) => ({
          type: 2,
          style: 5, // Link button
          label: b.label.trim(),
          url: b.url.trim(),
        })),
      });
    }

    const components: any[] = [
      {
        type: 17, // Container
        accent_color: decimalColor,
        components: containerComponents,
      },
    ];

    return {
      flags: 32768, // IS_COMPONENTS_V2
      components,
    };
  }, [decimalColor, title, subtitle, body, footer, thumbnailUrl, buttons]);

  // Keep rawJson in sync when in visual mode
  useEffect(() => {
    if (mode === "visual") {
      setRawJson(JSON.stringify(payload, null, 2));
    }
  }, [payload, mode]);

  // Apply Preset
  const handleApplyPreset = (key: string) => {
    const preset = PRESETS[key];
    if (!preset) return;
    setAccentColor(preset.accentColor);
    setTitle(preset.title);
    setSubtitle(preset.subtitle);
    setBody(preset.body);
    setFooter(preset.footer);
    setThumbnailUrl(preset.thumbnailUrl);
    setButtons([...preset.buttons]);
  };

  // Copy JSON
  const handleCopy = () => {
    navigator.clipboard.writeText(rawJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Send Message
  const handleSend = async () => {
    if (!selectedChannel) {
      setStatusMessage({ type: "error", text: "Please select a target Discord channel." });
      return;
    }

    let payloadToSend: any;
    try {
      payloadToSend = mode === "json" ? JSON.parse(rawJson) : payload;
      payloadToSend.flags = 32768;
    } catch (e: any) {
      setStatusMessage({ type: "error", text: "Invalid JSON format: " + e.message });
      return;
    }

    setSending(true);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/admin/discord/send-v2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channelId: selectedChannel,
          payload: payloadToSend,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMessage({
          type: "success",
          text: `Message posted successfully to #${channels.find((c) => c.id === selectedChannel)?.name || "channel"}!`,
        });
      } else {
        setStatusMessage({
          type: "error",
          text: data.error || "Failed to post message to Discord.",
        });
      }
    } catch (err: any) {
      setStatusMessage({
        type: "error",
        text: err.message || "Network error while broadcasting message.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-500/10 via-purple-500/10 to-emerald-500/10 border border-white/10 p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-xs font-semibold text-red-400 mb-2">
              <Sparkles size={13} />
              <span>Components V2 Embed Builder</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              Interactive Container & Embed Studio
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-xl">
              Design modern Discord Components V2 containers with buttons enclosed <strong>inside the embed</strong>, custom accent colors, rich markdown, and instant broadcasting.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMode(mode === "visual" ? "json" : "visual")}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-slate-200 transition-colors"
            >
              <Code2 size={14} />
              <span>{mode === "visual" ? "Switch to JSON" : "Switch to Visual"}</span>
            </button>
            <button
              onClick={handleSend}
              disabled={sending || loadingChannels}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-emerald-600 hover:from-red-500 hover:to-emerald-500 text-xs font-bold text-white shadow-lg shadow-red-500/20 disabled:opacity-50 transition-all"
            >
              {sending ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
              <span>{sending ? "Sending..." : "Publish to Discord"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Status Alert */}
      {statusMessage && (
        <div
          className={`flex items-center gap-3 p-4 rounded-xl border text-sm ${
            statusMessage.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-red-500/10 border-red-500/30 text-red-300"
          }`}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 size={18} className="shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle size={18} className="shrink-0 text-red-400" />
          )}
          <span className="flex-1">{statusMessage.text}</span>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-xs opacity-70 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Grid: Form / JSON Editor (Left) & Discord Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Editor Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* Channel Selector & Presets */}
          <div className="rounded-2xl bg-[#0f172a]/70 border border-white/[0.08] p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  <Hash size={14} className="text-sky-400" />
                  <span>Target Discord Channel</span>
                </label>
                <select
                  value={selectedChannel}
                  onChange={(e) => setSelectedChannel(e.target.value)}
                  disabled={loadingChannels || channels.length === 0}
                  className="w-full bg-[#0b101b] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400 disabled:opacity-50"
                >
                  {loadingChannels ? (
                    <option>Loading channels...</option>
                  ) : channels.length === 0 ? (
                    <option>No text channels found</option>
                  ) : (
                    channels.map((c) => (
                      <option key={c.id} value={c.id}>
                        #{c.name} ({c.id})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  <Sparkles size={14} className="text-emerald-400" />
                  <span>Apply Template Preset</span>
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {Object.entries(PRESETS).map(([key, p]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleApplyPreset(key)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] text-[11px] font-medium text-slate-300 text-left truncate transition-colors"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {mode === "visual" ? (
            /* Visual Form */
            <div className="rounded-2xl bg-[#0f172a]/70 border border-white/[0.08] p-5 space-y-5">
              {/* Accent Color Palette */}
              <div>
                <label className="flex items-center justify-between text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  <span className="flex items-center gap-2">
                    <Palette size={14} className="text-pink-400" />
                    <span>Container Accent Color</span>
                  </span>
                  <span className="font-mono text-slate-400">{accentColor}</span>
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {COLOR_PALETTE.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setAccentColor(c.hex)}
                      className={`h-7 px-2.5 rounded-lg text-[11px] font-medium flex items-center gap-1.5 border transition-all ${
                        accentColor.toLowerCase() === c.hex.toLowerCase()
                          ? "border-white text-white shadow-md shadow-white/10"
                          : "border-white/10 text-slate-400 hover:text-white"
                      }`}
                      style={{ backgroundColor: `${c.hex}22` }}
                    >
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.hex }} />
                      <span>{c.name}</span>
                    </button>
                  ))}
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                    title="Custom Color"
                  />
                </div>
              </div>

              {/* Title & Subtitle */}
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    <FileText size={14} className="text-emerald-400" />
                    <span>Container Title (Header)</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#0b101b] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
                    placeholder="Exudos Market | Official Links"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 block">
                    Subtitle / Tagline (Optional)
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full bg-[#0b101b] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
                    placeholder="Stick with us across all platforms! Find everything through the links below!"
                  />
                </div>
              </div>

              {/* Body Text */}
              <div>
                <label className="flex items-center justify-between text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  <span>Body Content (Markdown Supported)</span>
                  <span className="text-[10px] text-slate-500 font-normal">Leave blank for clean link cards</span>
                </label>
                <textarea
                  rows={4}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full bg-[#0b101b] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400 font-mono"
                  placeholder="### Section Heading&#10;> • Item description&#10;• **Bold text** or [links](https://...)"
                />
              </div>

              {/* Thumbnail URL */}
              <div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  <ImageIcon size={14} className="text-sky-400" />
                  <span>Accessory Thumbnail URL (Right Side)</span>
                </label>
                <input
                  type="url"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  className="w-full bg-[#0b101b] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400 font-mono"
                  placeholder="https://solarnodebd.com/logo.png"
                />
                <div className="flex gap-1.5 mt-2">
                  <button
                    type="button"
                    onClick={() => setThumbnailUrl("https://solarnodebd.com/logo.png")}
                    className="px-2 py-1 rounded bg-white/[0.04] text-[10px] text-slate-400 hover:text-white"
                  >
                    Solar Logo
                  </button>
                  <button
                    type="button"
                    onClick={() => setThumbnailUrl("https://solarnodebd.com/netflix.png")}
                    className="px-2 py-1 rounded bg-white/[0.04] text-[10px] text-slate-400 hover:text-white"
                  >
                    Netflix
                  </button>
                  <button
                    type="button"
                    onClick={() => setThumbnailUrl("")}
                    className="px-2 py-1 rounded bg-white/[0.04] text-[10px] text-red-400 hover:text-red-300"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {/* Action Row Buttons (Enclosed INSIDE the Container) */}
              <div className="pt-2 border-t border-white/[0.05] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    <LinkIcon size={14} className="text-sky-400" />
                    <span>Action Buttons (Inside Embed Container - Max 5)</span>
                  </label>
                  {buttons.length < 5 && (
                    <button
                      type="button"
                      onClick={() =>
                        setButtons([...buttons, { label: "New Link", url: "https://solarnodebd.com" }])
                      }
                      className="px-2 py-1 rounded bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 text-xs font-medium transition-colors"
                    >
                      + Add Button
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {buttons.map((btn, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 bg-[#0b101b] p-2 rounded-lg border border-white/[0.06]"
                    >
                      <span className="text-[11px] font-mono text-slate-500 w-4">{index + 1}.</span>
                      <input
                        type="text"
                        value={btn.label}
                        onChange={(e) => {
                          const updated = [...buttons];
                          updated[index].label = e.target.value;
                          setButtons(updated);
                        }}
                        placeholder="Button Label (e.g. 🌐 Website)"
                        className="flex-1 bg-black/40 border border-white/10 rounded px-2.5 py-1 text-xs text-white focus:outline-none focus:border-sky-400"
                      />
                      <input
                        type="url"
                        value={btn.url}
                        onChange={(e) => {
                          const updated = [...buttons];
                          updated[index].url = e.target.value;
                          setButtons(updated);
                        }}
                        placeholder="https://..."
                        className="flex-[1.5] bg-black/40 border border-white/10 rounded px-2.5 py-1 text-xs text-white font-mono focus:outline-none focus:border-sky-400"
                      />
                      <button
                        type="button"
                        onClick={() => setButtons(buttons.filter((_, i) => i !== index))}
                        className="p-1 rounded text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Remove button"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  {buttons.length === 0 && (
                    <p className="text-xs text-slate-500 italic">No buttons configured.</p>
                  )}
                </div>
              </div>

              {/* Footer Subtext */}
              <div>
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 block">
                  Footer Subtext (Optional)
                </label>
                <input
                  type="text"
                  value={footer}
                  onChange={(e) => setFooter(e.target.value)}
                  className="w-full bg-[#0b101b] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
                  placeholder="CHOR BAZARplace • Verified Network"
                />
              </div>
            </div>
          ) : (
            /* Raw JSON Editor */
            <div className="rounded-2xl bg-[#0f172a]/70 border border-white/[0.08] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Raw Discord Components V2 JSON Payload
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/[0.05] hover:bg-white/[0.1] text-xs text-slate-300 transition-colors"
                >
                  {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  <span>{copied ? "Copied" : "Copy JSON"}</span>
                </button>
              </div>
              <textarea
                rows={16}
                value={rawJson}
                onChange={(e) => setRawJson(e.target.value)}
                className="w-full bg-[#0b101b] border border-white/[0.08] rounded-lg p-3 text-xs text-emerald-400 font-mono focus:outline-none focus:border-emerald-400"
              />
              <p className="text-[11px] text-slate-500">
                You can paste this JSON into <code className="text-slate-400">/embed-json</code> directly inside Discord, or click &quot;Publish to Discord&quot; above.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Live Discord Client Simulation */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <Eye size={14} className="text-sky-400" />
              <span>Live Discord Components V2 Preview</span>
            </span>
            <span className="text-[11px] text-slate-500 font-mono">Enclosed Inside Embed</span>
          </div>

          {/* Discord Message Shell */}
          <div className="rounded-2xl bg-[#313338] p-5 shadow-2xl border border-white/5 font-sans text-slate-200">
            {/* Bot Avatar & Name */}
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center overflow-hidden shrink-0">
                <img src="/logo.png" alt="Bot" className="w-7 h-7 object-contain" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-white">EX • exudos.gg</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#5865f2] text-white tracking-wide">
                    APP
                  </span>
                  <span className="text-[11px] text-[#949ba4]">Today at 1:58 AM</span>
                </div>
              </div>
            </div>

            {/* Components V2 Container (Type 17) - ALL CONTENT AND BUTTONS INSIDE */}
            <div
              className="rounded-lg bg-[#2b2d31] p-4 relative overflow-hidden transition-all duration-300 shadow-md space-y-3"
              style={{
                borderLeft: `4px solid ${accentColor}`,
              }}
            >
              {/* Top Section (Type 9) */}
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-1.5">
                    {title || "Untitled Container"}
                  </h2>
                  {subtitle && (
                    <p className="text-xs text-[#dbdee1] mt-1.5 leading-relaxed">
                      {subtitle}
                    </p>
                  )}
                </div>

                {/* Accessory Thumbnail (Type 11) */}
                {thumbnailUrl && (
                  <div className="w-16 h-16 rounded-lg bg-black/40 border border-white/10 overflow-hidden shrink-0 flex items-center justify-center p-1">
                    <img
                      src={thumbnailUrl}
                      alt="Thumbnail"
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = "none";
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Separator Divider (Type 14) */}
              {body.trim() && (
                <div className="my-2 border-t border-white/[0.08]" />
              )}

              {/* Body Text (Type 10) */}
              {body.trim() && (
                <div className="text-xs text-[#dbdee1] leading-relaxed whitespace-pre-line space-y-1">
                  {body}
                </div>
              )}

              {/* Footer Subtext (Type 10 with -#) */}
              {footer.trim() && (
                <div className="mt-2 pt-2 text-[11px] text-[#949ba4] border-t border-white/[0.04]">
                  {footer}
                </div>
              )}

              {/* Action Buttons NESTED INSIDE THE CONTAINER */}
              {buttons.filter((b) => b.label.trim() && b.url.trim()).length > 0 && (
                <div className="pt-2 flex items-center gap-2 flex-wrap">
                  {buttons
                    .filter((b) => b.label.trim() && b.url.trim())
                    .slice(0, 5)
                    .map((btn, idx) => (
                      <a
                        key={idx}
                        href={btn.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#383a40] hover:bg-[#474950] text-white text-xs font-semibold transition-colors shadow-sm"
                      >
                        <span>{btn.label}</span>
                        <ExternalLink size={11} className="text-slate-300" />
                      </a>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
