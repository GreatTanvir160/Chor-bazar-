/**
 * Resolves local public thumbnails for products.
 * Matches by slug, product title keywords, and aliases.
 *
 * Available images in /public:
 *   adove.png, appletv.png, canva.png, chatgpt+.png, cruncyroll.png,
 *   cursor.png, disney+.png, dzan.png, elemantor.png, gemini.png,
 *   grammly.png, hbomax.png, hulu.png, jiohoster.png, microsoft.png,
 *   mubi.png, music.png, netflix.png, nord.png, pixi.png, prime.png,
 *   sonylib.png, steam.png, tktok.png, valorant.png, windows.png,
 *   ytpremium.png, zee5.png, zoom.png, logo.png
 */
export function getProductThumbnail(slug: string = "", title: string = ""): string {
  const s = slug.toLowerCase();
  const t = title.toLowerCase();

  // ===== Streaming & OTT Platforms =====
  if (s.includes("netflix") || t.includes("netflix")) return "/netflix.png";
  if (s.includes("youtube") || t.includes("youtube") || s === "ytpremium") return "/ytpremium.png";
  if (s.includes("crunchyroll") || t.includes("crunchyroll") || s.includes("cruncy")) return "/cruncyroll.png";
  if (s.includes("hbo") || t.includes("hbo")) return "/hbomax.png";
  if (s.includes("hulu") || t.includes("hulu")) return "/hulu.png";
  if (s.includes("zee5") || t.includes("zee5")) return "/zee5.png";
  if (s.includes("sonyliv") || s.includes("sonylib") || t.includes("sonyliv") || t.includes("sony liv")) return "/sonylib.png";
  if (s.includes("mubi") || t.includes("mubi")) return "/mubi.png";
  if (s.includes("dazn") || s.includes("dzan") || t.includes("dazn")) return "/dzan.png";

  // Hotstar / JioHotstar — must be before "disney" to avoid wrong match
  if (s.includes("hotstar") || s.includes("jiohotstar") || t.includes("hotstar") || t.includes("jiohotstar")) return "/jiohoster.png";

  // Disney+ (but not Disney+ Hotstar which is matched above)
  if (s.includes("disney") || t.includes("disney")) return "/disney+.png";

  // Apple TV+ (exact — not Apple Music)
  if (s.includes("apple-tv") || s.includes("appletv") || t.includes("apple tv")) return "/appletv.png";

  // Amazon Prime Video (not Amazon Music)
  if ((s.includes("prime") && s.includes("video")) || (s.includes("amazon") && !s.includes("music")) || (t.includes("prime video")) || (s === "amazon-prime-video")) return "/prime.png";
  if (s.includes("prime") && !s.includes("music")) return "/prime.png";

  // ===== AI Tools =====
  if (s.includes("cursor") || t.includes("cursor")) return "/cursor.png";
  if (s.includes("chatgpt") || s.includes("gpt") || s.includes("openai") || t.includes("chatgpt")) return "/chatgpt+.png";
  if (s.includes("gemini") || t.includes("gemini")) return "/gemini.png";

  // ===== Software, Tools & Productivity =====
  if (s.includes("windows") || t.includes("windows")) return "/windows.png";
  if (s.includes("grammarly") || s.includes("grammly") || t.includes("grammarly")) return "/grammly.png";
  if (s.includes("elementor") || s.includes("elemantor") || t.includes("elementor")) return "/elemantor.png";
  if (s.includes("zoom") || t.includes("zoom pro")) return "/zoom.png";
  if (s.includes("canva") || t.includes("canva")) return "/canva.png";
  if (s.includes("adobe") || s.includes("adove") || t.includes("adobe") || t.includes("photoshop") || t.includes("illustrator")) return "/adove.png";
  if (s.includes("microsoft") || s.includes("office-365") || t.includes("microsoft office")) return "/microsoft.png";
  if (s.includes("pixi") || s.includes("pixlr") || t.includes("pixi") || t.includes("pixlr")) return "/pixi.png";

  // NordVPN only (not all VPNs)
  if (s.includes("nord") || t.includes("nordvpn")) return "/nord.png";

  // ===== Music, Gaming & Social =====
  if (s.includes("spotify") || t.includes("spotify")) return "/music.png";
  if (s.includes("apple-music") || t.includes("apple music")) return "/music.png";
  if (s.includes("deezer") || t.includes("deezer")) return "/music.png";
  if (s.includes("amazon-music") || t.includes("amazon music")) return "/music.png";
  if (s.includes("steam") || t.includes("steam")) return "/steam.png";
  if (s.includes("valorant") || t.includes("valorant")) return "/valorant.png";
  if (s.includes("tiktok") || s.includes("tktok") || t.includes("tiktok")) return "/tktok.png";

  // ===== Fallback =====
  return "/logo.png";
}

/**
 * Returns true if a product has a dedicated thumbnail image in /public.
 */
export function hasProductThumbnail(slug: string = "", title: string = ""): boolean {
  const thumb = getProductThumbnail(slug, title);
  return thumb !== "/logo.png";
}

