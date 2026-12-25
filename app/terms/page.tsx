import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ShieldCheck,
  MessageSquare,
  AlertTriangle,
  FolderSync,
  EyeOff,
  BellOff,
  CreditCard,
  Lock,
  ExternalLink,
  Scale,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  HeartHandshake,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Server Guidelines & Terms of Service — CHOR BAZARplace",
  description:
    "Official guidelines, community rules, and terms of service for CHOR BAZARplace (solarnodebd.com). Read our standards on safety, respectful conduct, warranty, and fraud prevention.",
};

interface GuidelineRule {
  id: number;
  emojiId: string;
  emojiName: string;
  fallbackIcon: React.ReactNode;
  tag: string;
  tagColor: string;
  title: string;
  description: string;
  details?: string;
  links?: Array<{ text: string; url: string }>;
}

const GUIDELINES: GuidelineRule[] = [
  {
    id: 1,
    emojiId: "1549857001612255352",
    emojiName: "56",
    fallbackIcon: <HeartHandshake className="w-5 h-5 text-emerald-400" />,
    tag: "Community Respect",
    tagColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    title: "Be Respectful",
    description:
      "Treat everyone with respect. Insults, harassment, provocation, and unnecessary arguments are not allowed. Contact staff if you have an issue.",
    details:
      "We maintain a welcoming, professional atmosphere for both buyers and sellers. Hostility, hate speech, or belittling other members will lead to immediate timeouts or bans.",
  },
  {
    id: 2,
    emojiId: "1549848628506525846",
    emojiName: "40",
    fallbackIcon: <MessageSquare className="w-5 h-5 text-sky-400" />,
    tag: "Chat Etiquette",
    tagColor: "bg-sky-500/10 text-sky-400 border-sky-500/20",
    title: "Keep Chat Clean",
    description:
      "Do not spam messages, send suspicious links, or ping members unnecessarily. Keep conversations appropriate and relevant.",
    details:
      "Avoid repetitive message spam, wall of texts, chain messages, or posting malicious external links. Always verify links before sharing.",
  },
  {
    id: 3,
    emojiId: "1550032205273763951",
    emojiName: "emoji_44",
    fallbackIcon: <ShieldCheck className="w-5 h-5 text-red-400" />,
    tag: "Zero Tolerance",
    tagColor: "bg-red-500/10 text-red-400 border-red-500/20",
    title: "No Scamming",
    description:
      "Scamming, impersonating staff, submitting fake payment proof, or attempting fraud may result in a permanent ban.",
    details:
      "All transactions should go through solarnodebd.com or verified staff tickets. Staff will never DM you first asking for passwords or direct wallet transfers.",
  },
  {
    id: 4,
    emojiId: "1549848547015528500",
    emojiName: "31",
    fallbackIcon: <FolderSync className="w-5 h-5 text-purple-400" />,
    tag: "Organization",
    tagColor: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    title: "Use the Correct Channels",
    description:
      "Use the appropriate channels for purchases, support, reviews, and general conversations. Open a ticket when you need assistance.",
    details:
      "Keep transaction questions in #tickets, general banter in #general, and product reviews in #vouches. Misplaced inquiries slow down support times.",
  },
  {
    id: 5,
    emojiId: "1549848582876565564",
    emojiName: "34",
    fallbackIcon: <EyeOff className="w-5 h-5 text-amber-400" />,
    tag: "Safety & Decency",
    tagColor: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    title: "No NSFW Content",
    description:
      "Explicit, adult, harmful, or otherwise inappropriate content is strictly prohibited across all text channels, avatars, and profile bios.",
    details:
      "We strictly enforce an all-ages professional environment. Sharing explicit media, shock content, or offensive imagery results in an immediate permanent ban.",
  },
  {
    id: 6,
    emojiId: "1549856598862864455",
    emojiName: "54",
    fallbackIcon: <BellOff className="w-5 h-5 text-yellow-400" />,
    tag: "Staff Etiquette",
    tagColor: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    title: "Avoid Unnecessary Staff Pings",
    description:
      "Do not repeatedly ping staff. Open a ticket and wait patiently for a response.",
    details:
      "Our team operates across multiple time zones. Pinging staff members multiple times will not expedite your request. We review all tickets in order of receipt.",
  },
  {
    id: 7,
    emojiId: "1550032147837091870",
    emojiName: "emoji_43",
    fallbackIcon: <CreditCard className="w-5 h-5 text-rose-400" />,
    tag: "Financial Policy",
    tagColor: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    title: "No Fraudulent Chargebacks",
    description:
      "Fraudulent chargebacks or payment disputes involving successfully delivered orders may result in a permanent blacklist. Legitimate payment disputes will be reviewed fairly.",
    details:
      "If you experience an issue with your account warranty, open a replacement ticket. Opening uncoordinated bank disputes after receiving product credentials results in automatic revocation and IP/ID blacklisting.",
  },
  {
    id: 8,
    emojiId: "1550032672879808583",
    emojiName: "emoji_49",
    fallbackIcon: <Lock className="w-5 h-5 text-indigo-400" />,
    tag: "Account Security",
    tagColor: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
    title: "Protect Your Privacy",
    description:
      "Never share passwords, private credentials, phone numbers, or other sensitive personal information publicly.",
    details:
      "CHOR BAZARplace staff will only ask for Invoice IDs or transaction hashes inside private support tickets. Never post credentials or payment proofs in public chat rooms.",
  },
  {
    id: 9,
    emojiId: "1549856912936411247",
    emojiName: "52",
    fallbackIcon: <Scale className="w-5 h-5 text-blue-400" />,
    tag: "Platform Compliance",
    tagColor: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    title: "Follow Discord Rules",
    description:
      "All members must follow the Discord Terms of Service and Community Guidelines.",
    details:
      "Any violation of Discord's platform policies will be handled in accordance with Discord Community Safety guidelines.",
    links: [
      { text: "Discord Terms of Service", url: "https://discord.com/terms" },
      { text: "Community Guidelines", url: "https://discord.com/guidelines" },
    ],
  },
  {
    id: 10,
    emojiId: "1550032305551048704",
    emojiName: "emoji_45",
    fallbackIcon: <HelpCircle className="w-5 h-5 text-cyan-400" />,
    tag: "Resolution & Appeals",
    tagColor: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    title: "Respect Staff Decisions",
    description:
      "If you disagree with a decision, open a ticket and explain your concern calmly instead of arguing publicly.",
    details:
      "Staff decisions are made to safeguard the community. If you feel a mistake was made, our Senior Management team is glad to review ticket appeals submitted constructively.",
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#060911] text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <div className="relative overflow-hidden pt-32 pb-20 border-b border-white/[0.06]">
          {/* Ambient Glowing Background */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-emerald-500/15 via-sky-500/10 to-transparent blur-3xl pointer-events-none -z-10" />

          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            {/* Server Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-xs font-semibold text-emerald-400 mb-6 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Official Community Guidelines & Terms</span>
            </div>

            <div className="flex items-center justify-center gap-3 mb-4">
              <img
                src="https://cdn.discordapp.com/emojis/1550033121741643816.png?size=64&quality=lossless"
                alt="Solar Logo"
                className="w-10 h-10 object-contain drop-shadow"
              />
              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                CHOR BAZARplace — Guidelines
              </h1>
            </div>

            <div className="flex items-center justify-center gap-2 text-emerald-400 font-semibold text-base sm:text-lg mb-3">
              <Sparkles size={18} />
              <span>Welcome to CHOR BAZARplace!</span>
            </div>

            <p className="max-w-2xl mx-auto text-slate-300 text-sm sm:text-base leading-relaxed">
              Please follow these guidelines to keep our community safe, friendly, and trustworthy. Read them carefully before chatting, trading, or making a purchase on our platform.
            </p>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto mt-10">
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
                <span className="block text-xl font-extrabold text-white">10</span>
                <span className="text-[11px] text-slate-400">Core Rules</span>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
                <span className="block text-xl font-extrabold text-emerald-400">24/7</span>
                <span className="text-[11px] text-slate-400">Automated Delivery</span>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
                <span className="block text-xl font-extrabold text-sky-400">30-Day</span>
                <span className="text-[11px] text-slate-400">Full Warranty</span>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
                <span className="block text-xl font-extrabold text-purple-400">Verified</span>
                <span className="text-[11px] text-slate-400">Staff & Escrow</span>
              </div>
            </div>
          </div>
        </div>

        {/* Rules Grid */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <ShieldCheck className="text-emerald-400" size={22} />
              <span>Rules & Code of Conduct</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono">Last Updated: October 2026</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {GUIDELINES.map((rule) => (
              <div
                key={rule.id}
                className="group relative rounded-2xl bg-[#0b101b] border border-white/[0.07] hover:border-emerald-500/40 p-5 transition-all duration-200 hover:shadow-xl hover:shadow-emerald-500/5 flex flex-col justify-between"
              >
                <div>
                  {/* Top Row: Rule Number + Discord Custom Emoji + Tag */}
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center shrink-0 overflow-hidden shadow-inner group-hover:scale-105 transition-transform">
                        <img
                          src={`https://cdn.discordapp.com/emojis/${rule.emojiId}.png?size=64&quality=lossless`}
                          alt={`Rule ${rule.id} Emoji`}
                          className="w-6 h-6 object-contain"
                        />
                      </div>
                      <div>
                        <span className="text-xs font-mono font-bold text-slate-400">
                          RULE #{rule.id}
                        </span>
                        <h3 className="text-base font-bold text-white tracking-tight">
                          {rule.title}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${rule.tagColor} tracking-wide shrink-0`}
                    >
                      {rule.tag}
                    </span>
                  </div>

                  {/* Main Description */}
                  <p className="text-sm font-medium text-slate-200 leading-relaxed mb-2.5">
                    {rule.description}
                  </p>

                  {/* Additional Context & Policy Detail */}
                  {rule.details && (
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {rule.details}
                    </p>
                  )}
                </div>

                {/* Optional Helpful Links */}
                {rule.links && (
                  <div className="mt-4 pt-3 border-t border-white/[0.05] flex items-center gap-3">
                    {rule.links.map((link, idx) => (
                      <a
                        key={idx}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-400 hover:text-sky-300 transition-colors"
                      >
                        <span>{link.text}</span>
                        <ExternalLink size={11} />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Warranty & Storefront Policies */}
          <div id="warranty" className="mt-14 rounded-2xl bg-gradient-to-b from-[#0f172a] to-[#0b101b] border border-white/[0.08] p-6 sm:p-8 space-y-6 scroll-mt-24">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <CreditCard className="text-rose-400" size={20} />
                  <span>Warranty, Orders & Dispute Policy</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Applicable to all digital orders placed on solarnodebd.com and Discord tickets.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                  30-Day Guarantee
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-xl bg-white/[0.02] border border-white/[0.05] p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  <span>Instant Automated Delivery</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Keys, credentials, and software accounts are delivered to your Customer Dashboard and email immediately upon blockchain or local payment confirmation.
                </p>
              </div>

              <div className="rounded-xl bg-white/[0.02] border border-white/[0.05] p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <CheckCircle2 size={16} className="text-sky-400" />
                  <span>Full Replacement Warranty</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  If any credential stops working during your covered warranty period, open a replacement ticket on Discord with your Invoice ID. Replacements are issued promptly.
                </p>
              </div>

              <div className="rounded-xl bg-white/[0.02] border border-white/[0.05] p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <AlertTriangle size={16} className="text-rose-400" />
                  <span>Disputes & Blacklisting</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Filing chargebacks on fulfilled orders without contacting support violates Rule #7 and results in permanent blacklisting from our store network.
                </p>
              </div>
            </div>
          </div>

          {/* Thank You & Community Banner */}
          <div className="mt-10 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-sky-500/10 to-transparent border border-emerald-500/20 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2 text-emerald-400 font-bold text-base">
                <Sparkles size={18} />
                <span>Thank you for being part of CHOR BAZARplace!</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300">
                Shop safely, respect everyone, and enjoy your experience across our website and community.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/products"
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors shadow-lg shadow-emerald-500/20"
              >
                Browse Catalog
              </Link>
              <Link
                href="/dashboard"
                className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-white font-medium text-xs transition-colors"
              >
                Client Panel
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
