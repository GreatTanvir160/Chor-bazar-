import { NextRequest, NextResponse } from "next/server";
import {
  getDiscordAuthUrl,
  getDiscordRedirectUri,
  generateOAuthState,
  isDiscordConfigured,
  OAUTH_STATE_COOKIE_NAME,
} from "@/lib/auth/discord";
import { getCurrentUser, resolveCookieDomain } from "@/lib/auth/session";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode") === "link" ? "link" : "login";
    const returnTo = searchParams.get("returnTo") || undefined;

    // If attempting to link, ensure user is currently authenticated
    let currentUserId: string | undefined = undefined;
    if (mode === "link") {
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        return NextResponse.redirect(
          new URL("/login?redirect=/dashboard/settings&error=auth_required_for_link", req.url)
        );
      }
      currentUserId = currentUser.id;
    }

    // Check if Discord credentials are set up
    if (!isDiscordConfigured()) {
      const fallbackUrl =
        mode === "link"
          ? "/dashboard/settings?error=discord_not_configured"
          : "/login?error=discord_not_configured";
      return NextResponse.redirect(new URL(fallbackUrl, req.url));
    }

    // Generate signed state and CSRF token
    const { stateString, cookieValue } = generateOAuthState({
      mode,
      userId: currentUserId,
      returnTo,
    });

    const origin = req.nextUrl.origin;
    const redirectUri = getDiscordRedirectUri(origin);
    const discordUrl = getDiscordAuthUrl(stateString, redirectUri);

    const response = NextResponse.redirect(discordUrl);

    // Use the shared cookie domain resolver for consistency with the callback route
    const cookieDomain = resolveCookieDomain(req.headers);

    // Set HTTP-only secure cookie for CSRF state validation (10 minutes)
    response.cookies.set(OAUTH_STATE_COOKIE_NAME, cookieValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      domain: cookieDomain,
      path: "/",
      maxAge: 10 * 60, // 10 minutes
    });

    return response;
  } catch (err) {
    console.error("Error initiating Discord OAuth flow:", err);
    return NextResponse.redirect(new URL("/login?error=oauth_init_failed", req.url));
  }
}

