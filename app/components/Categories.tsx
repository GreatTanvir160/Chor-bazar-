"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

interface CategoryCard {
  id: string;
  title: string;
  subtitle: string;
  slug: string;
  accentColor: string;
  bgGradient: string;
  borderColor: string;
  hoverGlow: string;
  icons: React.ReactNode;
}

const CATEGORY_CARDS: CategoryCard[] = [
  {
    id: "accounts",
    title: "Accounts",
    subtitle: "Mail, streaming & software",
    slug: "accounts",
    accentColor: "#cbd5e1",
    bgGradient: "linear-gradient(155deg, rgba(30, 35, 45, 0.88) 0%, rgba(14, 16, 22, 0.95) 100%)",
    borderColor: "rgba(255, 255, 255, 0.08)",
    hoverGlow: "rgba(203, 213, 225, 0.15)",
    icons: (
      <div className="flex items-center gap-3.5 text-white">
        {/* Netflix N */}
        <svg className="h-7 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M5.398 0v24c1.866-.35 3.518-.737 5.02-1.168V8.673l3.75 13.784c1.603-.497 3.23-1.02 4.434-1.523V0h-4.382v14.475L10.378 0H5.398z" />
        </svg>
        {/* Gmail M */}
        <svg className="h-6 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L12 9.545l8.073-6.052C21.691 2.28 24 3.434 24 5.457z" />
        </svg>
        {/* Microsoft Grid */}
        <svg className="h-5 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M1 1h10v10H1V1zm12 0h10v10H13V1zM1 13h10v10H1V13zm12 0h10v10H13V13z" />
        </svg>
      </div>
    ),
  },
  {
    id: "streaming",
    title: "Streaming",
    subtitle: "Disney+, Paramount+ & more",
    slug: "ott-platforms",
    accentColor: "#ef4444",
    bgGradient: "linear-gradient(155deg, rgba(65, 15, 18, 0.88) 0%, rgba(20, 6, 8, 0.95) 100%)",
    borderColor: "rgba(239, 68, 68, 0.22)",
    hoverGlow: "rgba(239, 68, 68, 0.25)",
    icons: (
      <div className="flex items-center gap-3.5 text-white">
        {/* Paramount Mountain */}
        <svg className="h-7 w-auto fill-white" viewBox="0 0 24 24">
          <path d="M12 2L3 19h18L12 2zm0 5.2L16.2 16H7.8L12 7.2z" />
        </svg>
        {/* Disney+ */}
        <span className="font-serif font-black text-base italic tracking-tight text-white leading-none">
          Disney+
        </span>
        {/* Apple TV */}
        <svg className="h-5 w-auto fill-white" viewBox="0 0 24 24">
          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.88c.67-.82 1.13-1.96.99-3.11-.98.04-2.16.66-2.85 1.48-.61.71-1.14 1.88-.99 3 1.09.08 2.19-.56 2.85-1.37z" />
        </svg>
      </div>
    ),
  },
  {
    id: "music",
    title: "Music",
    subtitle: "Spotify, Tidal & Deezer",
    slug: "music-audio",
    accentColor: "#22c55e",
    bgGradient: "linear-gradient(155deg, rgba(12, 52, 28, 0.88) 0%, rgba(5, 20, 11, 0.95) 100%)",
    borderColor: "rgba(34, 197, 94, 0.22)",
    hoverGlow: "rgba(34, 197, 94, 0.25)",
    icons: (
      <div className="flex items-center gap-3.5 text-green-400">
        {/* Spotify */}
        <svg className="h-7 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
        </svg>
        {/* Tidal Diamonds */}
        <svg className="h-5 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M4 8l4-4 4 4-4 4-4-4zm8 0l4-4 4 4-4 4-4-4zm-8 8l4-4 4 4-4 4-4-4z" />
        </svg>
        {/* Deezer Bars */}
        <svg className="h-5 w-auto fill-current" viewBox="0 0 24 24">
          <rect x="2" y="14" width="3" height="6" rx="1" />
          <rect x="7" y="10" width="3" height="10" rx="1" />
          <rect x="12" y="6" width="3" height="14" rx="1" />
          <rect x="17" y="11" width="3" height="9" rx="1" />
        </svg>
      </div>
    ),
  },
  {
    id: "ai",
    title: "AI",
    subtitle: "ChatGPT, Gemini & Grok",
    slug: "ai-tools",
    accentColor: "#14b8a6",
    bgGradient: "linear-gradient(155deg, rgba(8, 48, 44, 0.88) 0%, rgba(4, 20, 18, 0.95) 100%)",
    borderColor: "rgba(20, 184, 166, 0.22)",
    hoverGlow: "rgba(20, 184, 166, 0.25)",
    icons: (
      <div className="flex items-center gap-3.5 text-teal-300">
        {/* ChatGPT */}
        <svg className="h-7 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.776.776 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.032.067L9.74 19.916a4.5 4.5 0 0 1-6.14-1.612zm-1.177-10.33a4.471 4.471 0 0 1 2.33-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.423 7.974zm16.657 3.855l-5.843-3.371 2.019-1.164a.076.076 0 0 1 .072 0l4.83 2.786a4.494 4.494 0 0 1-.676 8.105v-5.197a.795.795 0 0 0-.402-.159zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.31V6.978a.071.071 0 0 1 .029-.067l4.83-2.786a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.979a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 6.365a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5Z" />
        </svg>
        {/* AI Typography */}
        <span className="font-black text-xl tracking-tighter">AI</span>
        {/* Gemini Sparkle */}
        <svg className="h-6 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M12 0C12 6.627 6.627 12 0 12c6.627 0 12 5.373 12 12 0-6.627 5.373-12 12-12-6.627 0-12-5.373-12-12z" />
        </svg>
      </div>
    ),
  },
  {
    id: "software",
    title: "Software & Tools",
    subtitle: "Adobe, Canva & Office",
    slug: "productivity-design",
    accentColor: "#06b6d4",
    bgGradient: "linear-gradient(155deg, rgba(6, 42, 54, 0.88) 0%, rgba(3, 18, 24, 0.95) 100%)",
    borderColor: "rgba(6, 182, 212, 0.22)",
    hoverGlow: "rgba(6, 182, 212, 0.25)",
    icons: (
      <div className="flex items-center gap-3.5 text-cyan-300">
        {/* Adobe A */}
        <svg className="h-7 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M13.96 4h6.04v16.02h-4.32l-1.72-4.48zm-3.92 0l-5.04 16.02h4.52l1.64-4.48h4.28z" />
        </svg>
        {/* Canva Circle */}
        <div className="w-6 h-6 rounded-full border-2 border-cyan-300 flex items-center justify-center font-black text-xs text-cyan-300">
          C
        </div>
        {/* Windows */}
        <svg className="h-5 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-12.9-1.801" />
        </svg>
      </div>
    ),
  },
  {
    id: "vpn",
    title: "VPN & Privacy",
    subtitle: "Secure access worldwide",
    slug: "vpn-subscriptions",
    accentColor: "#3b82f6",
    bgGradient: "linear-gradient(155deg, rgba(14, 30, 68, 0.88) 0%, rgba(6, 12, 30, 0.95) 100%)",
    borderColor: "rgba(59, 130, 246, 0.22)",
    hoverGlow: "rgba(59, 130, 246, 0.25)",
    icons: (
      <div className="flex items-center gap-3.5 text-blue-300">
        {/* NordVPN */}
        <svg className="h-7 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M12 2L1 21h22L12 2zm0 6l6 10H6l6-10z" />
        </svg>
        {/* Shield */}
        <svg className="h-6 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
        </svg>
        {/* Surfshark */}
        <svg className="h-5 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14.5a3.5 3.5 0 0 1-5-3.1 3.5 3.5 0 0 1 5-3.1 3.5 3.5 0 0 1 0 6.2z" />
        </svg>
      </div>
    ),
  },
  {
    id: "cheats",
    title: "Cheats",
    subtitle: "Menus & spoofers",
    slug: "gaming-entertainment",
    accentColor: "#f97316",
    bgGradient: "linear-gradient(155deg, rgba(65, 24, 8, 0.88) 0%, rgba(26, 8, 3, 0.95) 100%)",
    borderColor: "rgba(249, 115, 22, 0.22)",
    hoverGlow: "rgba(249, 115, 22, 0.25)",
    icons: (
      <div className="flex items-center gap-3.5 text-orange-400">
        {/* Valorant V */}
        <svg className="h-7 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M9.8 3L2 14.8h5.3L12.5 7zm4.4 0L22 14.8h-5.3L11.5 7z" />
        </svg>
        {/* Apex A */}
        <svg className="h-6 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M12 2L4 20h4.5l2-5h3l2 5H20L12 2zm-1 9l1-3 1 3h-2z" />
        </svg>
        {/* R6 Stencil */}
        <span className="font-black text-xl tracking-tighter">6</span>
      </div>
    ),
  },
  {
    id: "games",
    title: "Games",
    subtitle: "Keys & top-ups",
    slug: "gaming-entertainment",
    accentColor: "#a855f7",
    bgGradient: "linear-gradient(155deg, rgba(45, 14, 72, 0.88) 0%, rgba(18, 5, 30, 0.95) 100%)",
    borderColor: "rgba(168, 85, 247, 0.22)",
    hoverGlow: "rgba(168, 85, 247, 0.25)",
    icons: (
      <div className="flex items-center gap-3.5 text-purple-400">
        {/* Steam */}
        <svg className="h-7 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0z" />
        </svg>
        {/* Fortnite F */}
        <span className="font-black italic text-xl tracking-tighter">F</span>
        {/* Roblox Box */}
        <svg className="h-5 w-auto fill-current rotate-12" viewBox="0 0 24 24">
          <path d="M3 3h18v18H3V3zm7 7h4v4h-4v-4z" />
        </svg>
      </div>
    ),
  },
  {
    id: "social",
    title: "Social Boost",
    subtitle: "Followers & views",
    slug: "productivity-design",
    accentColor: "#ec4899",
    bgGradient: "linear-gradient(155deg, rgba(68, 12, 42, 0.88) 0%, rgba(28, 4, 18, 0.95) 100%)",
    borderColor: "rgba(236, 72, 153, 0.22)",
    hoverGlow: "rgba(236, 72, 153, 0.25)",
    icons: (
      <div className="flex items-center gap-3.5 text-pink-400">
        {/* TikTok */}
        <svg className="h-7 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.88 2.89 2.89 0 0 1-2.88-2.88 2.89 2.89 0 0 1 2.88-2.88c.41 0 .8.09 1.15.25V9.45a6.37 6.37 0 0 0-1.15-.11 6.34 6.34 0 1 0 6.34 6.33V8.89a8.28 8.28 0 0 0 4.76 1.48V6.92c-.36-.05-.72-.13-1.04-.23z" />
        </svg>
        {/* Instagram */}
        <svg className="h-6 w-auto stroke-current fill-none" strokeWidth="2" viewBox="0 0 24 24">
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
        </svg>
        {/* YouTube */}
        <svg className="h-5 w-auto fill-current" viewBox="0 0 24 24">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      </div>
    ),
  },
  {
    id: "sports",
    title: "Sports",
    subtitle: "DAZN, NBA, UFC & more",
    slug: "ott-platforms",
    accentColor: "#eab308",
    bgGradient: "linear-gradient(155deg, rgba(58, 38, 6, 0.88) 0%, rgba(24, 15, 2, 0.95) 100%)",
    borderColor: "rgba(234, 179, 8, 0.22)",
    hoverGlow: "rgba(234, 179, 8, 0.25)",
    icons: (
      <div className="flex items-center gap-3.5 text-yellow-400">
        {/* DAZN badge */}
        <div className="px-1.5 py-0.5 border-2 border-yellow-400 font-black text-[9px] tracking-wider rounded">
          DAZN
        </div>
        {/* NBA Silhouette */}
        <svg className="h-6 w-auto fill-current" viewBox="0 0 24 24">
          <circle cx="12" cy="5" r="2.5" />
          <path d="M12 9l-4 4v7h3v-5l2-2 2 2v5h3v-7l-4-4z" />
        </svg>
        {/* WWE */}
        <span className="font-black italic text-base tracking-tighter">WWE</span>
      </div>
    ),
  },
];

interface CategoriesProps {
  initialCategories?: any[];
}

export default function Categories({ initialCategories = [] }: CategoriesProps) {
  const router = useRouter();

  const handleCardClick = (slug: string) => {
    router.push(`/products?category=${encodeURIComponent(slug)}`);
  };

  return (
    <section className="py-8 px-4 sm:px-6 relative overflow-hidden" id="categories">
      <div className="max-w-[1400px] mx-auto relative z-10">
        {/* Sleek Reference Header */}
        <div className="flex items-center gap-2.5 mb-5">
          <span className="w-1 h-3.5 rounded-full bg-red-500 flex-shrink-0" />
          <span className="text-[11px] font-bold tracking-[0.2em] text-slate-300 uppercase">
            SHOP BY CATEGORY
          </span>
        </div>

        {/* 5-Column Grid matching reference layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
          {CATEGORY_CARDS.map((card) => (
            <div
              key={card.id}
              onClick={() => handleCardClick(card.slug)}
              className="group relative h-[165px] p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer hover:-translate-y-1.5 hover:shadow-2xl"
              style={{
                background: card.bgGradient,
                borderColor: card.borderColor,
                boxShadow: `0 8px 24px -6px ${card.hoverGlow}`,
              }}
            >
              {/* Soft ambient radial glow */}
              <div
                className="absolute -top-12 -right-8 w-36 h-36 rounded-full blur-3xl opacity-35 group-hover:opacity-75 transition-opacity pointer-events-none"
                style={{ background: card.accentColor }}
              />

              {/* Top: 3 Platform Logos */}
              <div className="h-8 flex items-center relative z-10">
                {card.icons}
              </div>

              {/* Bottom: Title & Subtitle + Browse Button */}
              <div className="flex items-end justify-between gap-2 relative z-10">
                <div className="min-w-0 flex-1">
                  <h3 className="text-[17px] font-bold text-white tracking-tight group-hover:text-emerald-300 transition-colors truncate">
                    {card.title}
                  </h3>
                  <p className="text-[11px] text-slate-300 mt-0.5 flex items-center gap-1.5 font-medium truncate">
                    <span
                      className="w-1 h-1 rounded-full flex-shrink-0"
                      style={{ background: card.accentColor }}
                    />
                    <span className="truncate">{card.subtitle}</span>
                  </p>
                </div>

                {/* Browse Pill Button */}
                <span
                  className="px-2.5 py-1 text-[11px] font-semibold rounded-full border border-white/10 bg-white/5 text-slate-300 group-hover:text-white group-hover:bg-white/15 group-hover:border-white/20 transition-all flex items-center gap-1 shrink-0 shadow-sm"
                >
                  <span>Browse</span>
                  <ArrowUpRight
                    size={11}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
