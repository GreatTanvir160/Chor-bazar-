import { getProductThumbnail } from "../products/thumbnails";
export { getProductThumbnail };

export interface CatalogVariant {
  id: string;
  name: string;
  costPrice: number; // Original cost from table in BDT
  price: number;     // Cost + 40% profit in BDT
  stock: number;
  isBestValue?: boolean;
}

export interface CatalogProduct {
  title: string;
  slug: string;
  categoryName: string;
  categorySlug: string;
  desc: string;
  tag?: string;
  isFeatured?: boolean;
  isTrending?: boolean;
  variants: CatalogVariant[];
}

// Helper to calculate cost + 40% profit rounded to nearest integer
export function calcProfitPrice(cost: number): number {
  return Math.round(cost * 1.40);
}

export const PRODUCTS_CATALOG: CatalogProduct[] = [
  // ==========================================
  // OTT Platforms & Streaming Services
  // ==========================================
  {
    title: "Netflix 4K UHD",
    slug: "netflix-4k-uhd",
    categoryName: "OTT Platforms",
    categorySlug: "ott-platforms",
    desc: "Stream unlimited movies, TV shows, and anime in Ultra HD 4K on your TV, phone, tablet, and PC.",
    tag: "Bestseller",
    isFeatured: true,
    isTrending: true,
    variants: [
      { id: "netflix-1m-profile", name: "1 Month (1 Profile / 1 Device)", costPrice: 200, price: calcProfitPrice(200), stock: 25 },
      { id: "netflix-3m-profile", name: "3 Months (1 Profile / 1 Device)", costPrice: 550, price: calcProfitPrice(550), stock: 20 },
      { id: "netflix-1m-full", name: "1 Month (Full Account / Own Mail)", costPrice: 800, price: calcProfitPrice(800), stock: 15 },
      { id: "netflix-6m-profile", name: "6 Months (1 Profile / 1 Device)", costPrice: 1090, price: calcProfitPrice(1090), stock: 15 },
      { id: "netflix-1y-profile", name: "1 Year (1 Profile / 1 Device)", costPrice: 2150, price: calcProfitPrice(2150), stock: 10, isBestValue: true },
    ],
  },
  {
    title: "YouTube Premium",
    slug: "youtube-premium",
    categoryName: "OTT Platforms",
    categorySlug: "ott-platforms",
    desc: "Ad-free YouTube videos, background play, offline downloads, and YouTube Music Premium included.",
    tag: "Popular",
    isFeatured: true,
    isTrending: true,
    variants: [
      { id: "yt-1m-invite-trial", name: "1 Month Trial Invite", costPrice: 20, price: calcProfitPrice(20), stock: 50 },
      { id: "yt-1m-family-trial", name: "1 Month Trial Full Family", costPrice: 60, price: calcProfitPrice(60), stock: 30 },
      { id: "yt-1m-renewable", name: "1 Month Renewable Invite", costPrice: 120, price: calcProfitPrice(120), stock: 50 },
      { id: "yt-3m-renewable", name: "3 Months Renewable Invite", costPrice: 350, price: calcProfitPrice(350), stock: 40 },
      { id: "yt-6m-renewable", name: "6 Months Renewable Invite", costPrice: 620, price: calcProfitPrice(620), stock: 30 },
      { id: "yt-12m-renewable", name: "12 Months Renewable Invite", costPrice: 1200, price: calcProfitPrice(1200), stock: 25, isBestValue: true },
    ],
  },
  {
    title: "Amazon Prime Video",
    slug: "amazon-prime-video",
    categoryName: "OTT Platforms",
    categorySlug: "ott-platforms",
    desc: "Watch award-winning Amazon Originals, blockbuster movies, and trending TV shows in 4K HDR.",
    tag: "Hot Deal",
    isFeatured: true,
    variants: [
      { id: "prime-1m-profile", name: "1 Month (Single Profile)", costPrice: 40, price: calcProfitPrice(40), stock: 40 },
      { id: "prime-6m-profile", name: "6 Months (Single Profile)", costPrice: 80, price: calcProfitPrice(80), stock: 30 },
      { id: "prime-1m-own", name: "1 Month (Own Mail / Ready Account)", costPrice: 90, price: calcProfitPrice(90), stock: 30 },
      { id: "prime-6m-own", name: "6 Months (Own Mail / Ready Account)", costPrice: 200, price: calcProfitPrice(200), stock: 20 },
      { id: "prime-1y-own", name: "1 Year (Own Mail / Ready Account)", costPrice: 450, price: calcProfitPrice(450), stock: 20, isBestValue: true },
    ],
  },
  {
    title: "Crunchyroll Mega Fan",
    slug: "crunchyroll-mega-fan",
    categoryName: "OTT Platforms",
    categorySlug: "ott-platforms",
    desc: "Stream the world's largest anime library with same-day Japan releases in full 1080p HD without ads.",
    tag: "Anime",
    isFeatured: true,
    variants: [
      { id: "cr-1m-profile", name: "1 Month (Single Profile / 1 Device)", costPrice: 50, price: calcProfitPrice(50), stock: 40 },
      { id: "cr-2m-profile", name: "2 Months (Single Profile / 1 Device)", costPrice: 90, price: calcProfitPrice(90), stock: 30 },
      { id: "cr-1m-own", name: "1 Month (Own Mail Full Account)", costPrice: 190, price: calcProfitPrice(190), stock: 25 },
      { id: "cr-6m-profile", name: "6 Months (Single Profile / 1 Device)", costPrice: 230, price: calcProfitPrice(230), stock: 20 },
      { id: "cr-1y-profile", name: "1 Year (Single Profile / 1 Device)", costPrice: 380, price: calcProfitPrice(380), stock: 20, isBestValue: true },
      { id: "cr-1y-pass", name: "1 Year Password Changeable Account", costPrice: 1390, price: calcProfitPrice(1390), stock: 10 },
      { id: "cr-1y-full", name: "1 Year Full Account (Own Mail / Ready)", costPrice: 1490, price: calcProfitPrice(1490), stock: 10 },
    ],
  },
  {
    title: "Hotstar Premium",
    slug: "hotstar-premium",
    categoryName: "OTT Platforms",
    categorySlug: "ott-platforms",
    desc: "Disney+ Hotstar live cricket, Bollywood movies, global blockbusters, and live sports streaming.",
    tag: "Sports & Movies",
    isFeatured: true,
    variants: [
      { id: "hotstar-1m", name: "1 Month (1 Device Shared)", costPrice: 170, price: calcProfitPrice(170), stock: 30 },
      { id: "hotstar-3m", name: "3 Months (1 Device Shared)", costPrice: 450, price: calcProfitPrice(450), stock: 25 },
      { id: "hotstar-6m", name: "6 Months (1 Device Shared)", costPrice: 850, price: calcProfitPrice(850), stock: 20 },
      { id: "hotstar-12m", name: "12 Months (1 Device Shared)", costPrice: 1450, price: calcProfitPrice(1450), stock: 15, isBestValue: true },
    ],
  },
  {
    title: "Disney+ Hotstar (India / Global)",
    slug: "disney-plus-hotstar",
    categoryName: "OTT Platforms",
    categorySlug: "ott-platforms",
    desc: "All Disney, Marvel, Star Wars, Pixar, and live Premier League & cricket matches in HD.",
    variants: [
      { id: "dhotstar-1m", name: "1 Month (1 Device / 1 Profile)", costPrice: 250, price: calcProfitPrice(250), stock: 25 },
      { id: "dhotstar-3m", name: "3 Months (1 Device Shared)", costPrice: 690, price: calcProfitPrice(690), stock: 20 },
      { id: "dhotstar-6m", name: "6 Months (1 Device Shared)", costPrice: 1250, price: calcProfitPrice(1250), stock: 15 },
      { id: "dhotstar-1y", name: "1 Year (1 Device Shared)", costPrice: 2550, price: calcProfitPrice(2550), stock: 10, isBestValue: true },
    ],
  },
  {
    title: "JioHotstar",
    slug: "jiohotstar",
    categoryName: "OTT Platforms",
    categorySlug: "ott-platforms",
    desc: "JioHotstar Indian VIP access with verified Indian mobile number support for 1 device.",
    variants: [
      { id: "jiohot-1m", name: "1 Month (Indian Number / 1 Device)", costPrice: 230, price: calcProfitPrice(230), stock: 20 },
    ],
  },
  {
    title: "Disney+ Premium",
    slug: "disney-plus-premium",
    categoryName: "OTT Platforms",
    categorySlug: "ott-platforms",
    desc: "Stream exclusive Disney originals, Marvel cinematic releases, National Geographic, and more.",
    variants: [
      { id: "dp-1m", name: "1 Month (1 Device Shared)", costPrice: 120, price: calcProfitPrice(120), stock: 30 },
      { id: "dp-3m", name: "3 Months (1 Device Shared)", costPrice: 350, price: calcProfitPrice(350), stock: 25 },
      { id: "dp-6m", name: "6 Months (1 Device Shared)", costPrice: 690, price: calcProfitPrice(690), stock: 20 },
      { id: "dp-1y", name: "1 Year (1 Device Shared)", costPrice: 1390, price: calcProfitPrice(1390), stock: 15, isBestValue: true },
    ],
  },
  {
    title: "HBO Max",
    slug: "hbo-max",
    categoryName: "OTT Platforms",
    categorySlug: "ott-platforms",
    desc: "Watch HBO original series, Warner Bros movies, DC Universe, and premier theatrical releases.",
    variants: [
      { id: "hbo-1m-basic-share", name: "1 Month Basic Plan (1 Device / 1 Profile)", costPrice: 120, price: calcProfitPrice(120), stock: 30 },
      { id: "hbo-1m-std-share", name: "1 Month Standard Plan (1 Device Shared)", costPrice: 180, price: calcProfitPrice(180), stock: 25 },
      { id: "hbo-1m-basic-own", name: "1 Month Basic Plan (Own Mail Full Account)", costPrice: 590, price: calcProfitPrice(590), stock: 15 },
      { id: "hbo-1m-std-own", name: "1 Month Standard Plan (Own Mail Full Account)", costPrice: 890, price: calcProfitPrice(890), stock: 15, isBestValue: true },
    ],
  },
  {
    title: "Hulu Premium",
    slug: "hulu-premium",
    categoryName: "OTT Platforms",
    categorySlug: "ott-platforms",
    desc: "Stream full seasons of exclusive series, current episodes, hit movies, Hulu Originals, and more.",
    variants: [
      { id: "hulu-1m", name: "1 Month (1 Device / 1 Profile)", costPrice: 100, price: calcProfitPrice(100), stock: 30 },
      { id: "hulu-3m", name: "3 Months (1 Device Shared)", costPrice: 280, price: calcProfitPrice(280), stock: 20 },
      { id: "hulu-6m", name: "6 Months (1 Device Shared)", costPrice: 490, price: calcProfitPrice(490), stock: 15 },
      { id: "hulu-1y", name: "1 Year (1 Device Shared)", costPrice: 990, price: calcProfitPrice(990), stock: 10, isBestValue: true },
    ],
  },
  {
    title: "SonyLIV Premium",
    slug: "sonyliv-premium",
    categoryName: "OTT Platforms",
    categorySlug: "ott-platforms",
    desc: "Stream UEFA Champions League, WWE, live sports, Sony original series, and Indian TV shows.",
    variants: [
      { id: "sonyliv-1m-share", name: "1 Month (1 Device Shared)", costPrice: 100, price: calcProfitPrice(100), stock: 30 },
      { id: "sonyliv-3m-share", name: "3 Months (1 Device Shared)", costPrice: 250, price: calcProfitPrice(250), stock: 20 },
      { id: "sonyliv-1m-own", name: "1 Month (Own Mail Account)", costPrice: 250, price: calcProfitPrice(250), stock: 20 },
      { id: "sonyliv-6m-share", name: "6 Months (1 Device Shared)", costPrice: 490, price: calcProfitPrice(490), stock: 15 },
      { id: "sonyliv-3m-own", name: "3 Months (Own Mail Account)", costPrice: 650, price: calcProfitPrice(650), stock: 15 },
      { id: "sonyliv-1y-share", name: "1 Year (1 Device Shared)", costPrice: 950, price: calcProfitPrice(950), stock: 15, isBestValue: true },
      { id: "sonyliv-6m-own", name: "6 Months (Own Mail Account)", costPrice: 1250, price: calcProfitPrice(1250), stock: 10 },
      { id: "sonyliv-1y-own", name: "1 Year (Own Mail Account)", costPrice: 1990, price: calcProfitPrice(1990), stock: 10 },
    ],
  },
  {
    title: "Zee5 Premium",
    slug: "zee5-premium",
    categoryName: "OTT Platforms",
    categorySlug: "ott-platforms",
    desc: "Enjoy Indian films, Bollywood blockbusters, regional serials in Hindi, Bangla, Tamil, and Telugu.",
    variants: [
      { id: "zee5-1m", name: "1 Month (1 Device Shared)", costPrice: 150, price: calcProfitPrice(150), stock: 30 },
      { id: "zee5-3m", name: "3 Months (1 Device Shared)", costPrice: 390, price: calcProfitPrice(390), stock: 20 },
      { id: "zee5-6m", name: "6 Months (1 Device Shared)", costPrice: 790, price: calcProfitPrice(790), stock: 15 },
      { id: "zee5-1y", name: "1 Year (1 Device Shared)", costPrice: 1550, price: calcProfitPrice(1550), stock: 10, isBestValue: true },
    ],
  },
  {
    title: "MUBI",
    slug: "mubi-cinema",
    categoryName: "OTT Platforms",
    categorySlug: "ott-platforms",
    desc: "A hand-picked collection of acclaimed auteur cinema, award-winning indie films, and festival gems.",
    variants: [
      { id: "mubi-1m", name: "1 Month (1 Device Shared)", costPrice: 150, price: calcProfitPrice(150), stock: 25 },
      { id: "mubi-3m", name: "3 Months (1 Device Shared)", costPrice: 390, price: calcProfitPrice(390), stock: 20 },
      { id: "mubi-6m", name: "6 Months (1 Device Shared)", costPrice: 790, price: calcProfitPrice(790), stock: 15 },
      { id: "mubi-1y", name: "1 Year (1 Device Shared)", costPrice: 1490, price: calcProfitPrice(1490), stock: 10, isBestValue: true },
    ],
  },
  {
    title: "Apple TV+",
    slug: "apple-tv-plus",
    categoryName: "OTT Platforms",
    categorySlug: "ott-platforms",
    desc: "Critically acclaimed Apple Original films and series in 4K HDR Dolby Vision and Atmos.",
    variants: [
      { id: "appletv-1m", name: "1 Month (Activated On Your Apple ID)", costPrice: 250, price: calcProfitPrice(250), stock: 25 },
    ],
  },

  // ==========================================
  // Music & Audio Subscriptions
  // ==========================================
  // ==========================================
  // Music & Audio Subscriptions
  // ==========================================
  {
    title: "Spotify Premium",
    slug: "spotify-premium",
    categoryName: "Music & Audio",
    categorySlug: "music-audio",
    desc: "Ad-free music streaming, offline songs, high-fidelity sound, and unlimited skips.",
    tag: "Essential",
    isFeatured: true,
    isTrending: true,
    variants: [
      { id: "spot-1m-invite", name: "1 Month Own Mail Invite", costPrice: 80, price: calcProfitPrice(80), stock: 50 },
      { id: "spot-2m-invite", name: "2 Months Own Mail Invite", costPrice: 190, price: calcProfitPrice(190), stock: 35 },
      { id: "spot-3m-invite", name: "3 Months Own Mail Invite", costPrice: 280, price: calcProfitPrice(280), stock: 35 },
      { id: "spot-1m-family", name: "1 Month Full Family Own Mail", costPrice: 450, price: calcProfitPrice(450), stock: 20 },
      { id: "spot-6m-invite", name: "6 Months Own Mail Invite", costPrice: 490, price: calcProfitPrice(490), stock: 25 },
      { id: "spot-1y-invite", name: "1 Year Own Mail Invite", costPrice: 950, price: calcProfitPrice(950), stock: 25, isBestValue: true },
    ],
  },
  {
    title: "Apple Music",
    slug: "apple-music",
    categoryName: "Music & Audio",
    categorySlug: "music-audio",
    desc: "Lossless Audio and Spatial Audio with Dolby Atmos. Over 100 million songs on all Apple & Android devices.",
    variants: [
      { id: "am-1m-own", name: "1 Month Own Apple ID", costPrice: 150, price: calcProfitPrice(150), stock: 30 },
      { id: "am-3m-own", name: "3 Months Own Apple ID", costPrice: 390, price: calcProfitPrice(390), stock: 25 },
      { id: "am-3m-oldid", name: "3 Months Own Mail (On Existing Apple ID)", costPrice: 550, price: calcProfitPrice(550), stock: 20 },
      { id: "am-6m-own", name: "6 Months Own Apple ID", costPrice: 850, price: calcProfitPrice(850), stock: 20 },
      { id: "am-1y-own", name: "1 Year Own Apple ID", costPrice: 1690, price: calcProfitPrice(1690), stock: 15, isBestValue: true },
    ],
  },
  {
    title: "Deezer Music HiFi",
    slug: "deezer-music-hifi",
    categoryName: "Music & Audio",
    categorySlug: "music-audio",
    desc: "High Fidelity FLAC sound streaming with personalized Flow playlists and song identification.",
    variants: [
      { id: "deez-1m-ind", name: "1 Month Individual", costPrice: 150, price: calcProfitPrice(150), stock: 30 },
      { id: "deez-3m-ind", name: "3 Months Individual", costPrice: 390, price: calcProfitPrice(390), stock: 20 },
      { id: "deez-1m-fam", name: "1 Month Full Family", costPrice: 490, price: calcProfitPrice(490), stock: 15 },
      { id: "deez-6m-ind", name: "6 Months Individual", costPrice: 790, price: calcProfitPrice(790), stock: 15 },
      { id: "deez-3m-fam", name: "3 Months Full Family", costPrice: 1250, price: calcProfitPrice(1250), stock: 10 },
      { id: "deez-1y-ind", name: "1 Year Individual", costPrice: 1500, price: calcProfitPrice(1500), stock: 15, isBestValue: true },
      { id: "deez-6m-fam", name: "6 Months Full Family", costPrice: 2500, price: calcProfitPrice(2500), stock: 10 },
      { id: "deez-1y-fam", name: "1 Year Full Family", costPrice: 4990, price: calcProfitPrice(4990), stock: 10 },
    ],
  },
  {
    title: "Amazon Music Unlimited",
    slug: "amazon-music-unlimited",
    categoryName: "Music & Audio",
    categorySlug: "music-audio",
    desc: "HD and Ultra HD studio master audio, Dolby Atmos, and ad-free offline playback.",
    variants: [
      { id: "amu-1m", name: "1 Month (Own Mail)", costPrice: 150, price: calcProfitPrice(150), stock: 25 },
      { id: "amu-3m", name: "3 Months (Own Mail)", costPrice: 390, price: calcProfitPrice(390), stock: 20 },
      { id: "amu-6m", name: "6 Months (Own Mail)", costPrice: 790, price: calcProfitPrice(790), stock: 15 },
      { id: "amu-1y", name: "1 Year (Own Mail)", costPrice: 1500, price: calcProfitPrice(1500), stock: 10, isBestValue: true },
    ],
  },

  // ==========================================
  // VPN Subscriptions
  // ==========================================
  // ==========================================
  // VPN Subscriptions
  // ==========================================
  {
    title: "NordVPN Premium",
    slug: "nordvpn-premium",
    categoryName: "VPN Subscriptions",
    categorySlug: "vpn-subscriptions",
    desc: "Military-grade encryption, double VPN, Threat Protection against malware, and lightning speeds.",
    tag: "Fast & Secure",
    isFeatured: true,
    isTrending: true,
    variants: [
      { id: "nord-1m-share", name: "1 Month (1 Device Shared)", costPrice: 120, price: calcProfitPrice(120), stock: 35 },
      { id: "nord-6m-share", name: "6 Months (1 Device Shared)", costPrice: 590, price: calcProfitPrice(590), stock: 25 },
      { id: "nord-1m-own", name: "1 Month (Own Mail Private)", costPrice: 699, price: calcProfitPrice(699), stock: 20 },
      { id: "nord-1y-own", name: "1 Year (Own Mail Private)", costPrice: 1450, price: calcProfitPrice(1450), stock: 20, isBestValue: true },
      { id: "nord-2y-own", name: "2 Years (Own Mail Private)", costPrice: 3250, price: calcProfitPrice(3250), stock: 15 },
    ],
  },

  // ==========================================
  // AI & Creativity Tools
  // ==========================================
  // ==========================================
  // AI & Creativity Tools
  // ==========================================
  {
    title: "ChatGPT Plus & Pro",
    slug: "chatgpt-plus-pro",
    categoryName: "AI Tools",
    categorySlug: "ai-tools",
    desc: "Access GPT-4o, OpenAI o1 reasoning model, DALL·E 3, Advanced Voice Mode, and custom GPTs.",
    tag: "Top AI",
    isFeatured: true,
    isTrending: true,
    variants: [
      { id: "gpt-1m-share", name: "1 Month Plus (1 Device Shared)", costPrice: 280, price: calcProfitPrice(280), stock: 35 },
      { id: "gpt-1m-full", name: "1 Month Plus (Own Mail Full Account)", costPrice: 1800, price: calcProfitPrice(1800), stock: 20 },
      { id: "gpt-1m-pro-share", name: "1 Month Pro Plan (1 Device Shared $30)", costPrice: 3900, price: calcProfitPrice(3900), stock: 10 },
      { id: "gpt-1m-pro-full", name: "1 Month Pro Plan (Full Account $160)", costPrice: 20800, price: calcProfitPrice(20800), stock: 5, isBestValue: true },
    ],
  },
  {
    title: "Cursor AI Pro",
    slug: "cursor-ai-pro",
    categoryName: "AI Tools",
    categorySlug: "ai-tools",
    desc: "The AI-first Code Editor built for pair-programming with Claude 3.5 Sonnet and full-codebase indexing.",
    tag: "Developer",
    isFeatured: true,
    variants: [
      { id: "cursor-1m-pro", name: "1 Month Pro Plan (Own Mail $20 Tier)", costPrice: 1420, price: calcProfitPrice(1420), stock: 20 },
      { id: "cursor-1m-biz", name: "1 Month Business Plan (Own Mail $40 Tier)", costPrice: 2550, price: calcProfitPrice(2550), stock: 15, isBestValue: true },
    ],
  },
  {
    title: "Gemini Advanced AI",
    slug: "gemini-advanced-ai",
    categoryName: "AI Tools",
    categorySlug: "ai-tools",
    desc: "Google Gemini Advanced 1.5 Pro with 1M context window and Google Workspace integration.",
    variants: [
      { id: "gemini-1m-own", name: "1 Month (Own Mail Account)", costPrice: 150, price: calcProfitPrice(150), stock: 30 },
    ],
  },

  // ==========================================
  // Productivity, Design & Software
  // ==========================================
  // ==========================================
  // Productivity, Design & Software
  // ==========================================
  {
    title: "Canva Pro & Education",
    slug: "canva-pro",
    categoryName: "Productivity & Design",
    categorySlug: "productivity-design",
    desc: "Premium templates, Brand Kits, magic background remover, and 100M+ stock assets.",
    tag: "Essential",
    isFeatured: true,
    isTrending: true,
    variants: [
      { id: "canva-6m-edu", name: "6 Months Education (Own Mail Invite)", costPrice: 40, price: calcProfitPrice(40), stock: 50 },
      { id: "canva-1y-edu", name: "1 Year Education (Own Mail Invite)", costPrice: 50, price: calcProfitPrice(50), stock: 50 },
      { id: "canva-1m-pro-inv", name: "1 Month Pro (Own Mail Invite)", costPrice: 100, price: calcProfitPrice(100), stock: 40 },
      { id: "canva-1m-paid-own", name: "1 Month Pro Paid (Own Mail Full Account)", costPrice: 150, price: calcProfitPrice(150), stock: 30 },
      { id: "canva-1m-pro-full", name: "1 Month Pro Full Account", costPrice: 250, price: calcProfitPrice(250), stock: 25 },
      { id: "canva-3m-paid-own", name: "3 Months Pro Paid (Own Mail Full Account)", costPrice: 390, price: calcProfitPrice(390), stock: 20 },
      { id: "canva-1y-edu-owner", name: "1 Year Education Owner Full Account", costPrice: 550, price: calcProfitPrice(550), stock: 15 },
      { id: "canva-6m-paid-own", name: "6 Months Pro Paid (Own Mail Full Account)", costPrice: 790, price: calcProfitPrice(790), stock: 15 },
      { id: "canva-1y-paid-own", name: "1 Year Pro Paid (Own Mail Full Account)", costPrice: 1250, price: calcProfitPrice(1250), stock: 15, isBestValue: true },
    ],
  },
  {
    title: "Adobe Creative Cloud (All Apps)",
    slug: "adobe-creative-cloud",
    categoryName: "Productivity & Design",
    categorySlug: "productivity-design",
    desc: "Complete suite of 20+ creative apps including Photoshop, Illustrator, Premiere Pro, and After Effects.",
    tag: "Creative Suite",
    isFeatured: true,
    variants: [
      { id: "acc-1m-own", name: "1 Month (Own Mail Account)", costPrice: 450, price: calcProfitPrice(450), stock: 25 },
      { id: "acc-3m-own", name: "3 Months (Own Mail Account)", costPrice: 1050, price: calcProfitPrice(1050), stock: 20 },
      { id: "acc-6m-own", name: "6 Months (Own Mail Account)", costPrice: 2000, price: calcProfitPrice(2000), stock: 15 },
      { id: "acc-1y-own", name: "1 Year (Own Mail Account)", costPrice: 3800, price: calcProfitPrice(3800), stock: 10, isBestValue: true },
    ],
  },
  {
    title: "Microsoft Office 365",
    slug: "microsoft-office-365",
    categoryName: "Productivity & Design",
    categorySlug: "productivity-design",
    desc: "Word, Excel, PowerPoint, Outlook, and 1TB OneDrive cloud storage across all devices.",
    variants: [
      { id: "o365-1y-random", name: "1 Year (Random Account)", costPrice: 250, price: calcProfitPrice(250), stock: 30 },
      { id: "o365-1y-own", name: "1 Year (Own Mail Account)", costPrice: 1200, price: calcProfitPrice(1200), stock: 20, isBestValue: true },
    ],
  },
  {
    title: "Windows 10 / 11 Pro Genuine License",
    slug: "windows-product-key",
    categoryName: "Productivity & Design",
    categorySlug: "productivity-design",
    desc: "Genuine digital activation retail product key for Windows 10, 10 Pro, 11, and 11 Pro.",
    tag: "Lifetime",
    variants: [
      { id: "win-key", name: "Windows 10/10 Pro/11/11 Pro Genuine License Key", costPrice: 250, price: calcProfitPrice(250), stock: 50 },
    ],
  },
  {
    title: "Grammarly Premium",
    slug: "grammarly-premium",
    categoryName: "Productivity & Design",
    categorySlug: "productivity-design",
    desc: "Real-time AI writing assistant for vocabulary suggestions, tone adjustments, and plagiarism checking.",
    variants: [
      { id: "gram-1m-share", name: "1 Month (1 Device Shared)", costPrice: 150, price: calcProfitPrice(150), stock: 30 },
      { id: "gram-1m-own", name: "1 Month (Own Mail Account)", costPrice: 350, price: calcProfitPrice(350), stock: 25 },
      { id: "gram-3m-own", name: "3 Months (Own Mail Account)", costPrice: 650, price: calcProfitPrice(650), stock: 20 },
      { id: "gram-1y-own", name: "1 Year (Own Mail Account)", costPrice: 1550, price: calcProfitPrice(1550), stock: 15, isBestValue: true },
    ],
  },
  {
    title: "Zoom Pro",
    slug: "zoom-pro",
    categoryName: "Productivity & Design",
    categorySlug: "productivity-design",
    desc: "Host group meetings without the 40-minute limit, cloud recording storage, and meeting reports.",
    variants: [
      { id: "zoom-1m-share", name: "1 Month (Shared)", costPrice: 150, price: calcProfitPrice(150), stock: 25 },
      { id: "zoom-1m-own", name: "1 Month (Own Mail Account)", costPrice: 550, price: calcProfitPrice(550), stock: 20, isBestValue: true },
    ],
  },
  {
    title: "Elementor Pro",
    slug: "elementor-pro",
    categoryName: "Productivity & Design",
    categorySlug: "productivity-design",
    desc: "The world's leading WordPress website builder plugin with all Pro widgets and theme builder unlocked.",
    variants: [
      { id: "elem-1y", name: "1 Year Pro License", costPrice: 250, price: calcProfitPrice(250), stock: 40 },
    ],
  },
];


export function mapCatalogProduct(item: CatalogProduct) {
  const minPrice = item.variants[0]?.price || 0;
  return {
    id: item.slug,
    title: item.title,
    slug: item.slug,
    desc: item.desc,
    price: minPrice,
    originalPrice: Math.round(minPrice * 1.3),
    image: getProductThumbnail(item.slug, item.title),
    tag: item.tag || null,
    rating: 5.0,
    reviews: 18,
    stock: item.variants.reduce((acc, v) => acc + (v.stock || 10), 0),
    isFeatured: !!item.isFeatured,
    isTrending: !!item.isTrending,
    categoryId: item.categorySlug,
    category: {
      id: item.categorySlug,
      name: item.categoryName,
      slug: item.categorySlug,
      color: null,
    },
    group: null,
    details: {
      bannerBadge: item.tag || "Verified",
      activeViewers: 14,
      soldCountText: "250+ delivered",
      rating: 5.0,
      reviewCount: 24,
      aboutText: item.desc,
      deliveryType: "manual" as const,
      variants: item.variants.map((v) => ({
        id: v.id,
        name: v.name,
        price: v.price,
        stock: v.stock,
        isBestValue: v.isBestValue,
      })),
      features: [
        { title: "Instant Delivery", desc: "Fast activation directly to your account or email." },
        { title: "Full Warranty", desc: "100% replacement warranty throughout your subscription period." },
        { title: "Official Access", desc: "Genuine premium subscription without interruptions." },
      ],
      howItWorks: [
        { step: "01", title: "Choose Variant", desc: "Select your desired subscription duration or tier." },
        { step: "02", title: "Complete Payment", desc: "Pay securely via bKash, Nagad, Rocket or Crypto." },
        { step: "03", title: "Receive Activation", desc: "Get your account credentials or invite delivered immediately." },
      ],
    },
  };
}

export function getCatalogProductBySlug(slug: string) {
  const item = PRODUCTS_CATALOG.find(
    (p) => p.slug === slug || p.slug.toLowerCase() === slug.toLowerCase()
  );
  if (!item) return null;
  return mapCatalogProduct(item);
}

export function getRelatedCatalogProducts(slug: string, limit: number = 4) {
  const current = PRODUCTS_CATALOG.find((p) => p.slug === slug || p.slug.toLowerCase() === slug.toLowerCase());
  if (!current) {
    return PRODUCTS_CATALOG.slice(0, limit).map(mapCatalogProduct);
  }
  return PRODUCTS_CATALOG
    .filter((p) => p.slug !== current.slug && p.categorySlug === current.categorySlug)
    .slice(0, limit)
    .map(mapCatalogProduct);
}

export function getCatalogCategories() {
  const map: Record<string, { id: string; name: string; slug: string; products: any[] }> = {};

  for (const item of PRODUCTS_CATALOG) {
    if (!map[item.categorySlug]) {
      map[item.categorySlug] = {
        id: item.categorySlug,
        name: item.categoryName,
        slug: item.categorySlug,
        products: [],
      };
    }
    map[item.categorySlug].products.push({
      id: item.slug,
      title: item.title,
      slug: item.slug,
      image: getProductThumbnail(item.slug, item.title),
      tag: item.tag || null,
    });
  }

  return Object.values(map).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    color: null,
    count: c.products.length,
    products: c.products,
  }));
}

export function filterCatalogProducts(
  categorySlug?: string | null,
  search?: string | null,
  featured?: string | null,
  trending?: string | null
) {
  let list = PRODUCTS_CATALOG.map(mapCatalogProduct);

  if (categorySlug && categorySlug !== "all") {
    list = list.filter(
      (p) => p.category.slug === categorySlug || p.categoryId === categorySlug
    );
  }

  if (search) {
    const q = search.toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        (p.tag && p.tag.toLowerCase().includes(q))
    );
  }

  if (featured === "true") {
    list = list.filter((p) => p.isFeatured);
  }

  if (trending === "true") {
    list = list.filter((p) => p.isTrending);
  }

  return list;
}


