import { prisma } from "../lib/prisma";

interface SeedProduct {
  title: string;
  slug: string;
  desc: string;
  price: number;
  originalPrice?: number;
  image: string;
  tag: string;
  rating: number;
  reviews: number;
  stock: number;
  isFeatured: boolean;
  isTrending: boolean;
  categorySlug: string;
  details: any;
}

const SAMPLE_PRODUCTS: SeedProduct[] = [
  // 1. Accounts
  {
    title: "Microsoft 365 Family - 1 Year Private Account",
    slug: "microsoft-365-family-1-year",
    desc: "Full Word, Excel, PowerPoint, Outlook plus 1TB OneDrive cloud storage. Private login with password change allowed.",
    price: 4.99,
    originalPrice: 19.99,
    image: "/software.jpg",
    tag: "Office & Cloud",
    rating: 4.9,
    reviews: 218,
    stock: 45,
    isFeatured: true,
    isTrending: true,
    categorySlug: "accounts",
    details: {
      rating: 4.9,
      bannerBadge: "Instant Delivery",
      variants: [
        { id: "1y", name: "1 Year Private", price: 4.99, stock: 45 },
        { id: "lifetime", name: "Lifetime Enterprise", price: 11.99, stock: 20 },
      ],
      features: [
        { title: "Full Office Suite", desc: "Access Word, Excel, PowerPoint and more.", icon: "laptop" },
        { title: "1TB Cloud Storage", desc: "Private secure OneDrive cloud storage.", icon: "lock" },
        { title: "Instant Access", desc: "Credentials generated immediately upon payment.", icon: "clock" },
      ],
      whatYouGet: ["Official Microsoft 365 login", "1TB OneDrive Cloud space", "Support & warranty"],
    },
  },
  {
    title: "Google One 2TB + Gemini Advanced",
    slug: "google-one-2tb-gemini-advanced",
    desc: "Private 2TB cloud storage invitation for Google Drive, Photos, Gmail and Gemini 1.5 Pro access.",
    price: 6.50,
    originalPrice: 24.00,
    image: "/software.jpg",
    tag: "Google Cloud",
    rating: 5.0,
    reviews: 142,
    stock: 19,
    isFeatured: true,
    isTrending: false,
    categorySlug: "accounts",
    details: {
      rating: 5.0,
      bannerBadge: "Instant Delivery",
      variants: [{ id: "6m", name: "6 Months", price: 6.50, stock: 19 }, { id: "12m", name: "12 Months", price: 11.99, stock: 14 }],
      features: [
        { title: "2TB Space", desc: "Shared into your own Google account.", icon: "mail" },
        { title: "Gemini Advanced", desc: "Google Ultra AI reasoning engine.", icon: "sparkles" },
      ],
    },
  },

  // 2. Streaming
  {
    title: "Netflix Premium (4K UHD & HDR) - Private Profile",
    slug: "netflix-premium-4k-uhd",
    desc: "Watch Netflix originals, movies, and TV shows in 4K Ultra HD and Dolby Atmos with a private personal profile.",
    price: 3.99,
    originalPrice: 15.99,
    image: "/netflix.png",
    tag: "Streaming",
    rating: 4.95,
    reviews: 840,
    stock: 50,
    isFeatured: true,
    isTrending: true,
    categorySlug: "streaming",
    details: {
      rating: 4.95,
      bannerBadge: "Instant Delivery",
      variants: [
        { id: "1m", name: "1 Month Private Profile", price: 3.99, stock: 50 },
        { id: "3m", name: "3 Months Private Profile", price: 9.99, stock: 35 },
        { id: "12m", name: "12 Months Private Profile", price: 29.99, stock: 20, isBestValue: true },
      ],
      features: [
        { title: "4K UHD + HDR", desc: "Highest resolution streaming.", icon: "tv" },
        { title: "Private Profile", desc: "Your own PIN-protected profile.", icon: "lock" },
        { title: "Instant Delivery", desc: "Receive credentials immediately after checkout.", icon: "clock" },
      ],
      whatYouGet: [
        "Official Netflix Premium account access",
        "Personal private PIN-locked profile",
        "Full warranty and instant replacement support",
      ],
    },
  },
  {
    title: "Disney+ Premium (4K UHD & No Ads) - 12 Months",
    slug: "disney-plus-premium-12-months",
    desc: "Watch Marvel, Star Wars, Pixar, Disney and National Geographic in crisp 4K HDR without advertisements.",
    price: 3.49,
    originalPrice: 13.99,
    image: "/streaming.jpg",
    tag: "Streaming",
    rating: 4.9,
    reviews: 420,
    stock: 34,
    isFeatured: true,
    isTrending: true,
    categorySlug: "streaming",
    details: {
      rating: 4.9,
      bannerBadge: "Instant Delivery",
      variants: [
        { id: "1m", name: "1 Month", price: 1.20, stock: 40 },
        { id: "12m", name: "12 Months", price: 3.49, stock: 34, isBestValue: true },
      ],
      features: [
        { title: "4K UHD + HDR", desc: "Stream in ultra high definition.", icon: "tv" },
        { title: "No Ads", desc: "Ad-free experience on all devices.", icon: "clock" },
      ],
    },
  },

  // 3. Music
  {
    title: "Spotify Premium Individual - 12 Months Upgrade",
    slug: "spotify-premium-individual-12-months",
    desc: "Upgrade your own personal Spotify account or get a pre-activated account with ad-free music, offline downloads, and unlimited skips.",
    price: 3.99,
    originalPrice: 11.99,
    image: "/music.jpg",
    tag: "Music",
    rating: 4.95,
    reviews: 890,
    stock: 58,
    isFeatured: true,
    isTrending: true,
    categorySlug: "music",
    details: {
      rating: 4.95,
      bannerBadge: "Instant Delivery",
      variants: [
        { id: "3m", name: "3 Months", price: 1.50, stock: 25 },
        { id: "12m", name: "12 Months Upgrade", price: 3.99, stock: 58, isBestValue: true },
        { id: "lifetime", name: "Lifetime Plan", price: 8.99, stock: 15 },
      ],
      features: [
        { title: "Ad-free music", desc: "Listen continuously without breaks.", icon: "headphones" },
        { title: "Offline playback", desc: "Download playlists on up to 5 devices.", icon: "laptop" },
      ],
    },
  },
  {
    title: "Tidal HiFi Plus Master Quality - 3 Months",
    slug: "tidal-hifi-plus-3-months",
    desc: "Lossless Master Quality Audio (MQA), Dolby Atmos and Sony 360 Reality Audio for true audiophiles.",
    price: 2.50,
    originalPrice: 9.99,
    image: "/music.jpg",
    tag: "HiFi Audio",
    rating: 4.8,
    reviews: 95,
    stock: 22,
    isFeatured: false,
    isTrending: false,
    categorySlug: "music",
    details: {
      rating: 4.8,
      bannerBadge: "Instant Delivery",
      variants: [{ id: "3m", name: "3 Months", price: 2.50, stock: 22 }],
    },
  },

  // 4. AI Systems
  {
    title: "ChatGPT Plus & GPT-4o Dedicated Account",
    slug: "chatgpt-plus-gpt-4o-account",
    desc: "Private personal OpenAI account with ChatGPT Plus subscription active. Access to GPT-4o, DALL-E 3, Voice Mode, and Custom GPTs.",
    price: 7.99,
    originalPrice: 20.00,
    image: "/software.jpg",
    tag: "AI Systems",
    rating: 5.0,
    reviews: 620,
    stock: 28,
    isFeatured: true,
    isTrending: true,
    categorySlug: "ai",
    details: {
      rating: 5.0,
      bannerBadge: "Instant Delivery",
      variants: [
        { id: "1m", name: "1 Month Dedicated", price: 7.99, stock: 28 },
        { id: "3m", name: "3 Months Dedicated", price: 19.99, stock: 12 },
      ],
      features: [
        { title: "GPT-4o Access", desc: "Fastest multimodal reasoning.", icon: "sparkles" },
        { title: "Voice & Vision", desc: "Full voice chat and image generation.", icon: "laptop" },
      ],
    },
  },

  // 5. Software & Tools
  {
    title: "Adobe Creative Cloud All Apps - 1 Year (Own Email)",
    slug: "adobe-creative-cloud-all-apps-1-year",
    desc: "Official Adobe CC license applied directly to your own email address. Includes Photoshop, Illustrator, Premiere Pro, After Effects + 100GB Cloud.",
    price: 18.99,
    originalPrice: 59.99,
    image: "/software.jpg",
    tag: "Design Suite",
    rating: 4.9,
    reviews: 310,
    stock: 14,
    isFeatured: true,
    isTrending: true,
    categorySlug: "software",
    details: {
      rating: 4.9,
      bannerBadge: "Instant Delivery",
      variants: [
        { id: "3m", name: "3 Months", price: 7.50, stock: 10 },
        { id: "12m", name: "12 Months (Own Email)", price: 18.99, stock: 14, isBestValue: true },
      ],
      features: [
        { title: "30+ Adobe Apps", desc: "Photoshop, Premiere, After Effects, Illustrator.", icon: "laptop" },
        { title: "Direct to Email", desc: "Invited to official team enterprise seat.", icon: "mail" },
      ],
    },
  },
  {
    title: "Canva Pro Lifetime License (Own Email)",
    slug: "canva-pro-lifetime-license",
    desc: "Unlock premium stock photos, brand kits, background remover, and magic AI studio with lifetime access on your existing account.",
    price: 3.50,
    originalPrice: 12.99,
    image: "/software.jpg",
    tag: "Design",
    rating: 5.0,
    reviews: 740,
    stock: 99,
    isFeatured: true,
    isTrending: false,
    categorySlug: "software",
    details: {
      rating: 5.0,
      bannerBadge: "Instant Delivery",
      variants: [{ id: "lifetime", name: "Lifetime Pro Upgrade", price: 3.50, stock: 99 }],
    },
  },

  // 6. VPN & Privacy
  {
    title: "NordVPN Ultimate - 2 Years Plan",
    slug: "nordvpn-ultimate-2-years-plan",
    desc: "Ultra-fast VPN with 6,000+ servers worldwide, Threat Protection malware blocker, Meshnet and Dark Web monitor.",
    price: 4.49,
    originalPrice: 15.99,
    image: "/streaming.jpg",
    tag: "Privacy & Security",
    rating: 4.9,
    reviews: 512,
    stock: 36,
    isFeatured: true,
    isTrending: true,
    categorySlug: "vpn",
    details: {
      rating: 4.9,
      bannerBadge: "Instant Delivery",
      variants: [
        { id: "1y", name: "1 Year", price: 2.80, stock: 20 },
        { id: "2y", name: "2 Years Plan", price: 4.49, stock: 36, isBestValue: true },
      ],
      features: [
        { title: "60+ Countries", desc: "Worldwide high-speed obfuscated servers.", icon: "lock" },
        { title: "No-Logs Policy", desc: "Audited zero-logging security.", icon: "shield" },
      ],
    },
  },

  // 7. Cheats & Tools
  {
    title: "Kernel HWID Spoofer - Undetected Permanent / Temp",
    slug: "kernel-hwid-spoofer-undetected",
    desc: "Clean EAC, BE, Vanguard and Ricochet HWID bans. Includes registry cleaner, network adapter re-mapper, and disk serials spoofer.",
    price: 9.99,
    originalPrice: 29.99,
    image: "/games.jpg",
    tag: "Security Tools",
    rating: 4.8,
    reviews: 180,
    stock: 25,
    isFeatured: true,
    isTrending: true,
    categorySlug: "cheats",
    details: {
      rating: 4.8,
      bannerBadge: "Instant Delivery",
      variants: [
        { id: "1d", name: "1 Day Pass", price: 3.50, stock: 50 },
        { id: "30d", name: "30 Days Key", price: 9.99, stock: 25 },
        { id: "lifetime", name: "Lifetime Key", price: 24.99, stock: 10 },
      ],
    },
  },

  // 8. Gaming & Keys
  {
    title: "Steam Wallet $50 USD Global Gift Card Code",
    slug: "steam-wallet-50-usd-global-code",
    desc: "Official digital activation key for Steam. Redeemable worldwide to add $50 USD directly to your Steam balance.",
    price: 39.99,
    originalPrice: 50.00,
    image: "/games.jpg",
    tag: "Gaming & Keys",
    rating: 5.0,
    reviews: 940,
    stock: 42,
    isFeatured: true,
    isTrending: true,
    categorySlug: "gaming",
    details: {
      rating: 5.0,
      bannerBadge: "Instant Delivery",
      variants: [
        { id: "20", name: "$20 USD Key", price: 16.99, stock: 30 },
        { id: "50", name: "$50 USD Key", price: 39.99, stock: 42, isBestValue: true },
        { id: "100", name: "$100 USD Key", price: 78.50, stock: 15 },
      ],
      features: [
        { title: "Global Region", desc: "No region lock, works in all countries.", icon: "laptop" },
        { title: "Instant Key", desc: "Key code delivered right after checkout.", icon: "clock" },
      ],
    },
  },
  {
    title: "Valorant Points 2050 VP Global Code",
    slug: "valorant-points-2050-vp-code",
    desc: "Instant digital code to unlock the latest battle pass, knife skins, and gun bundles in Riot Games Valorant.",
    price: 14.50,
    originalPrice: 19.99,
    image: "/games.jpg",
    tag: "Riot Points",
    rating: 4.9,
    reviews: 320,
    stock: 60,
    isFeatured: true,
    isTrending: false,
    categorySlug: "gaming",
    details: {
      rating: 4.9,
      bannerBadge: "Instant Delivery",
      variants: [
        { id: "1000", name: "1000 VP", price: 7.99, stock: 45 },
        { id: "2050", name: "2050 VP", price: 14.50, stock: 60 },
      ],
    },
  },

  // 9. Social Boost
  {
    title: "TikTok 10,000 High Retention Followers (Non-Drop)",
    slug: "tiktok-10000-followers-non-drop",
    desc: "Boost your TikTok creator profile to unlock LIVE streaming and TikTok Shop. Delivered smoothly with 30-day auto-refill warranty.",
    price: 5.99,
    originalPrice: 18.00,
    image: "/streaming.jpg",
    tag: "Social Boost",
    rating: 4.9,
    reviews: 430,
    stock: 80,
    isFeatured: true,
    isTrending: true,
    categorySlug: "social",
    details: {
      rating: 4.9,
      bannerBadge: "Instant Delivery",
      variants: [
        { id: "2k", name: "2,000 Followers", price: 1.80, stock: 99 },
        { id: "10k", name: "10,000 Followers", price: 5.99, stock: 80, isBestValue: true },
        { id: "50k", name: "50,000 Followers", price: 24.50, stock: 25 },
      ],
      features: [
        { title: "No Password Required", desc: "Just provide your public profile username.", icon: "lock" },
        { title: "Refill Warranty", desc: "Automatic 30 days refill protection.", icon: "shield" },
      ],
    },
  },

  // 10. Sports & OTT
  {
    title: "DAZN Global Annual Pass - Football & Boxing",
    slug: "dazn-global-annual-pass",
    desc: "Watch live UFC, Premier League, UEFA Champions League, NFL, Formula 1 and world championship boxing fights in Full HD.",
    price: 6.99,
    originalPrice: 29.99,
    image: "/streaming.jpg",
    tag: "Live Sports",
    rating: 4.85,
    reviews: 310,
    stock: 26,
    isFeatured: true,
    isTrending: true,
    categorySlug: "sports",
    details: {
      rating: 4.85,
      bannerBadge: "Instant Delivery",
      variants: [
        { id: "1m", name: "1 Month Pass", price: 2.50, stock: 30 },
        { id: "12m", name: "12 Months Season Pass", price: 6.99, stock: 26, isBestValue: true },
      ],
      features: [
        { title: "Live HD Streaming", desc: "Watch on Smart TV, PC, and Mobile.", icon: "tv" },
        { title: "PPV Fights Included", desc: "Access to top tier match cards.", icon: "headphones" },
      ],
    },
  },
];

async function seedCatalog() {
  console.log("Seeding realistic marketplace catalog products...");

  const allCategories = await prisma.category.findMany();
  const categoryMap = new Map(allCategories.map((c) => [c.slug, c.id]));

  for (const item of SAMPLE_PRODUCTS) {
    const categoryId = categoryMap.get(item.categorySlug);
    if (!categoryId) {
      console.warn(`Category slug '${item.categorySlug}' not found in DB! Skipping product '${item.title}'`);
      continue;
    }

    const existing = await prisma.product.findUnique({
      where: { slug: item.slug },
    });

    const data = {
      title: item.title,
      slug: item.slug,
      desc: item.desc,
      price: item.price,
      originalPrice: item.originalPrice,
      image: item.image,
      tag: item.tag,
      rating: item.rating,
      reviews: item.reviews,
      stock: item.stock,
      isFeatured: item.isFeatured,
      isTrending: item.isTrending,
      details: item.details,
      categoryId: categoryId,
    };

    if (!existing) {
      const created = await prisma.product.create({ data });
      console.log(`+ Created product: ${created.title} ($${created.price})`);
    } else {
      await prisma.product.update({
        where: { slug: item.slug },
        data,
      });
      console.log(`✔ Updated product: ${item.title}`);
    }
  }

  const total = await prisma.product.count();
  console.log(`\nCatalog seeded successfully! Total products in DB: ${total}`);
}

seedCatalog()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
