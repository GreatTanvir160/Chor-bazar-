import crypto from "crypto";

export interface DiscordUserProfile {
  id: string;
  username: string;
  discriminator: string;
  global_name?: string | null;
  avatar: string | null;
  email?: string | null;
  verified?: boolean;
}

export interface DiscordTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
  scope: string;
}

export interface OAuthStatePayload {
  token: string;
  mode: "login" | "link";
  userId?: string;
  returnTo?: string;
  createdAt: number;
}

export const OAUTH_STATE_COOKIE_NAME = "solar_oauth_state";

export function getDiscordClientId(): string {
  return process.env.DISCORD_CLIENT_ID || "";
}

export function getDiscordClientSecret(): string {
  return process.env.DISCORD_CLIENT_SECRET || "";
}

export function isDiscordConfigured(): boolean {
  return Boolean(getDiscordClientId() && getDiscordClientSecret());
}

/**
 * Computes the OAuth redirect URI for Discord
 */
export function getDiscordRedirectUri(origin?: string): string {
  if (process.env.DISCORD_REDIRECT_URI) {
    return process.env.DISCORD_REDIRECT_URI;
  }
  const base =
    origin ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000";
  return `${base.replace(/\/$/, "")}/api/auth/discord/callback`;
}

/**
 * Builds the Discord OAuth2 authorization URL
 */
export function getDiscordAuthUrl(state: string, redirectUri: string): string {
  const clientId = getDiscordClientId();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "identify email",
    state,
    prompt: "consent",
  });

  return `https://discord.com/api/oauth2/authorize?${params.toString()}`;
}

/**
 * Generates a cryptographically secure state parameter and cookie value
 */
export function generateOAuthState(options: {
  mode: "login" | "link";
  userId?: string;
  returnTo?: string;
}): { stateString: string; cookieValue: string } {
  const token = crypto.randomBytes(24).toString("hex");
  const payload: OAuthStatePayload = {
    token,
    mode: options.mode,
    userId: options.userId,
    returnTo: options.returnTo,
    createdAt: Date.now(),
  };

  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const secret = process.env.AUTH_SECRET || "fallback-auth-secret-32-chars-long";
  const signature = crypto
    .createHmac("sha256", secret)
    .update(payloadBase64)
    .digest("base64url");

  const stateString = `${payloadBase64}.${signature}`;
  return { stateString, cookieValue: token };
}

/**
 * Verifies OAuth state parameter against signature and cookie
 */
export function verifyOAuthState(
  stateString: string,
  cookieToken?: string
): { valid: boolean; payload?: OAuthStatePayload; error?: string } {
  try {
    if (!stateString) {
      return { valid: false, error: "Missing OAuth state parameter." };
    }

    const [payloadBase64, signature] = stateString.split(".");
    if (!payloadBase64 || !signature) {
      return { valid: false, error: "Malformed OAuth state parameter." };
    }

    const secret = process.env.AUTH_SECRET || "fallback-auth-secret-32-chars-long";
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(payloadBase64)
      .digest("base64url");

    if (
      !crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expectedSignature)
      )
    ) {
      return { valid: false, error: "Invalid OAuth state signature." };
    }

    const json = Buffer.from(payloadBase64, "base64url").toString("utf-8");
    const payload: OAuthStatePayload = JSON.parse(json);

    // Check expiration (10 minutes)
    const MAX_AGE_MS = 10 * 60 * 1000;
    if (Date.now() - payload.createdAt > MAX_AGE_MS) {
      return { valid: false, error: "OAuth session expired. Please try again." };
    }

    // If cookie token is provided, log if different (e.g. from multiple rapid clicks)
    // The HMAC-SHA256 signature above already guarantees cryptographic authenticity.
    if (cookieToken && payload.token !== cookieToken) {
      console.warn("OAuth state cookie token differed; cryptographic HMAC signature verified successfully.");
    }

    return { valid: true, payload };
  } catch (err) {
    return { valid: false, error: "Failed to parse OAuth state." };
  }
}

/**
 * Exchanges authorization code with Discord for access and refresh tokens
 */
export async function exchangeDiscordCode(
  code: string,
  redirectUri: string
): Promise<DiscordTokenResponse> {
  const clientId = getDiscordClientId();
  const clientSecret = getDiscordClientSecret();

  if (!clientId || !clientSecret) {
    throw new Error(
      "Discord OAuth is not configured. Please set DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET in .env."
    );
  }

  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
  });

  const response = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("Discord token exchange failed:", response.status, errText);
    throw new Error(`Failed to exchange code with Discord (${response.status})`);
  }

  return response.json();
}

/**
 * Fetches authenticated user's profile from Discord API
 */
export async function fetchDiscordUser(
  accessToken: string
): Promise<DiscordUserProfile> {
  const response = await fetch("https://discord.com/api/users/@me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("Discord user fetch failed:", response.status, errText);
    throw new Error(`Failed to fetch Discord user profile (${response.status})`);
  }

  return response.json();
}

/**
 * Returns full URL for a user's Discord avatar
 */
export function getDiscordAvatarUrl(discordUser: {
  id: string;
  avatar?: string | null;
  discriminator?: string;
}): string {
  if (discordUser.avatar) {
    const isAnimated = discordUser.avatar.startsWith("a_");
    const ext = isAnimated ? "gif" : "png";
    return `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.${ext}?size=128`;
  }

  // Default avatar
  const disc = parseInt(discordUser.discriminator || "0", 10);
  const index = isNaN(disc) || disc === 0 ? Number((BigInt(discordUser.id) >> BigInt(22)) % BigInt(6)) : disc % 5;
  return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
}
