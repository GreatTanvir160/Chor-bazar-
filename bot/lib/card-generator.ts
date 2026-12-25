export interface CardData {
  username: string;
  avatarUrl?: string | null;
  level: number;
  currentXp: number;
  nextLevelXp: number;
  progressPercent: number;
  rank?: number;
  joinDate?: string;
}

/**
 * Downloads an image and converts it into a base64 data URI for embedding in SVG
 */
async function getBase64Image(url?: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const contentType = res.headers.get("content-type") || "image/png";
    return `data:${contentType};base64,${buffer.toString("base64")}`;
  } catch (err) {
    console.error("[Card Generator] Failed to fetch avatar:", err);
    return null;
  }
}

/**
 * Escapes text for XML/SVG safety
 */
function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "&": return "&amp;";
      case "'": return "&apos;";
      case '"': return "&quot;";
      default: return c;
    }
  });
}

/**
 * Generates an XP / Rank Card PNG buffer matching the screenshot aesthetic.
 * If sharp is not installed, gracefully returns null without throwing an exception.
 */
export async function generateRankCard(data: CardData): Promise<Buffer | null> {
  let sharpModule: any = null;
  try {
    sharpModule = (await import("sharp")).default;
  } catch {
    console.warn("[Card Generator] 'sharp' library is not available. Skipping rank card PNG generation.");
    return null;
  }

  const width = 640;
  const height = 210;

  const avatarBase64 = await getBase64Image(data.avatarUrl);
  const safeUsername = escapeXml(data.username.slice(0, 16));
  const rankText = `RANK #${data.rank ?? 1}`;
  const levelText = `Lvl ${data.level}`;
  const xpText = `${data.currentXp.toLocaleString()} / ${data.nextLevelXp.toLocaleString()} XP`;
  const dateText = escapeXml(data.joinDate || "Member");

  const progressPercent = Math.max(0, Math.min(100, data.progressPercent));
  const barWidth = 380;
  const fillWidth = Math.max(12, Math.round((barWidth * progressPercent) / 100));

  const svg = `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="card-clip">
      <rect x="0" y="0" width="${width}" height="${height}" rx="24" ry="24" />
    </clipPath>
    <clipPath id="avatar-clip">
      <circle cx="112" cy="105" r="62" />
    </clipPath>
    <linearGradient id="card-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#dbd6c4" />
      <stop offset="50%" stop-color="#d3cdb8" />
      <stop offset="100%" stop-color="#c9c2ac" />
    </linearGradient>
    <linearGradient id="bar-fill" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ede7d5" />
      <stop offset="100%" stop-color="#fdfbf5" />
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000000" flood-opacity="0.25" />
    </filter>
  </defs>

  <!-- Outer Card Frame -->
  <g clip-path="url(#card-clip)">
    <!-- Base Warm Background -->
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#card-bg)" />

    <!-- Subtle Anime / Tech Silhouette Accent -->
    <circle cx="560" cy="-20" r="160" fill="rgba(0,0,0,0.04)" />
    <circle cx="380" cy="220" r="140" fill="rgba(0,0,0,0.03)" />

    <!-- Coin / Moneybag Icon Top-Right -->
    <g transform="translate(565, 20)">
      <circle cx="20" cy="20" r="18" fill="rgba(0,0,0,0.12)" />
      <text x="20" y="26" font-size="20" text-anchor="middle">💰</text>
    </g>

    <!-- Avatar Background Circle Ring -->
    <circle cx="112" cy="105" r="68" fill="#ede8d6" filter="url(#shadow)" />
    <circle cx="112" cy="105" r="64" fill="#323238" />

    <!-- Avatar Image or Fallback -->
    ${
      avatarBase64
        ? `<image href="${avatarBase64}" x="50" y="43" width="124" height="124" clip-path="url(#avatar-clip)" preserveAspectRatio="xMidYMid slice" />`
        : `<circle cx="112" cy="105" r="62" fill="#10b981" />
           <text x="112" y="118" font-family="'Segoe UI', Roboto, sans-serif" font-size="38" font-weight="bold" fill="#ffffff" text-anchor="middle">${safeUsername[0]}</text>`
    }

    <!-- Avatar Outer Border -->
    <circle cx="112" cy="105" r="62" fill="none" stroke="#ede8d6" stroke-width="4" />

    <!-- Display Name -->
    <text x="210" y="72" font-family="'Segoe UI', Roboto, 'Helvetica Neue', sans-serif" font-size="34" font-weight="900" fill="#ffffff" filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.4))">
      ${safeUsername}
    </text>

    <!-- Progress Bar Track (Dark pill) -->
    <rect x="210" y="96" width="${barWidth}" height="24" rx="12" ry="12" fill="#696860" opacity="0.65" />

    <!-- Progress Bar Fill (Light cream pill) -->
    <rect x="210" y="96" width="${fillWidth}" height="24" rx="12" ry="12" fill="url(#bar-fill)" filter="drop-shadow(0px 1px 3px rgba(0,0,0,0.2))" />

    <!-- Badges Row -->
    <!-- XP Pill -->
    <rect x="210" y="138" width="105" height="24" rx="6" ry="6" fill="#66655c" opacity="0.8" />
    <text x="262" y="154" font-family="'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" fill="#ede8d6" text-anchor="middle">
      ${xpText}
    </text>

    <!-- Rank Pill -->
    <rect x="325" y="138" width="80" height="24" rx="6" ry="6" fill="#66655c" opacity="0.8" />
    <text x="365" y="154" font-family="'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" fill="#ede8d6" text-anchor="middle">
      ${rankText}
    </text>

    <!-- Level Pill -->
    <rect x="415" y="138" width="62" height="24" rx="6" ry="6" fill="#32312b" opacity="0.9" />
    <text x="446" y="154" font-family="'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="800" fill="#ffffff" text-anchor="middle">
      ${levelText}
    </text>

    <!-- Date Pill -->
    <rect x="487" y="138" width="103" height="24" rx="6" ry="6" fill="#66655c" opacity="0.8" />
    <text x="538" y="154" font-family="'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="600" fill="#ede8d6" text-anchor="middle">
      ${dateText}
    </text>
  </g>
</svg>
  `.trim();

  try {
    return await sharpModule(Buffer.from(svg)).png().toBuffer();
  } catch (err) {
    console.error("[Card Generator] Failed to render SVG to PNG buffer:", err);
    return null;
  }
}
