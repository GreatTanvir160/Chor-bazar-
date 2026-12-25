import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  exchangeDiscordCode,
  fetchDiscordUser,
  getDiscordRedirectUri,
  getDiscordAvatarUrl,
  verifyOAuthState,
  OAUTH_STATE_COOKIE_NAME,
} from "@/lib/auth/discord";
import {
  createSessionToken,
  getCurrentUser,
  resolveCookieDomain,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth/session";
import { getAccountUrl, getAdminUrl } from "@/lib/urls";
import { syncGuildMemberMilestoneRole } from "@/lib/discord/rest";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const discordError = searchParams.get("error");
  const discordErrorDesc = searchParams.get("error_description");

  // Extract host for subdomain routing
  const reqHost = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const hostNoPort = reqHost.split(":")[0].toLowerCase();

  // Read CSRF cookie
  const cookieToken = req.cookies.get(OAUTH_STATE_COOKIE_NAME)?.value;

  const cookieDomain = resolveCookieDomain(req.headers);

  // Cleanup helper for the CSRF cookie across subdomains
  const clearStateCookie = (res: NextResponse) => {
    res.cookies.delete({
      name: OAUTH_STATE_COOKIE_NAME,
      domain: cookieDomain,
      path: "/",
    });
    return res;
  };

  // Helper to resolve redirect target to appropriate subdomain
  const resolveTargetUrl = (targetPathOrUrl: string, role?: string): string => {
    if (targetPathOrUrl.startsWith("http://") || targetPathOrUrl.startsWith("https://")) {
      return targetPathOrUrl;
    }
    const cleanPath = targetPathOrUrl.startsWith("/") ? targetPathOrUrl : `/${targetPathOrUrl}`;
    if (role === "ADMIN" || cleanPath.startsWith("/admin")) {
      return getAdminUrl(cleanPath);
    }
    return getAccountUrl(cleanPath);
  };

  // Helper to set session cookie directly on redirect response
  const setSessionOnResponse = (res: NextResponse, token: string) => {
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      domain: cookieDomain,
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
    return res;
  };

  // 1. Handle user cancellation or Discord OAuth errors
  if (discordError) {
    console.warn("Discord returned error:", discordError, discordErrorDesc);
    const redirectUrl =
      discordError === "access_denied"
        ? "/login?error=discord_cancelled"
        : `/login?error=${encodeURIComponent(discordError)}`;
    return clearStateCookie(NextResponse.redirect(new URL(resolveTargetUrl(redirectUrl))));
  }

  // 2. Validate code & state
  if (!code || !state) {
    return clearStateCookie(
      NextResponse.redirect(new URL(resolveTargetUrl("/login?error=missing_oauth_params")))
    );
  }

  // 3. Verify state signature and CSRF cookie token
  const stateVerification = verifyOAuthState(state, cookieToken);
  if (!stateVerification.valid || !stateVerification.payload) {
    console.error("Invalid OAuth state verification:", stateVerification.error);
    return clearStateCookie(
      NextResponse.redirect(
        new URL(
          resolveTargetUrl(`/login?error=${encodeURIComponent(stateVerification.error || "invalid_state")}`)
        )
      )
    );
  }

  const { mode, userId: stateUserId, returnTo } = stateVerification.payload;

  try {
    const origin = req.nextUrl.origin;
    const redirectUri = getDiscordRedirectUri(origin);

    // 4. Exchange code for Discord tokens
    const tokens = await exchangeDiscordCode(code, redirectUri);

    // 5. Fetch Discord user profile
    const discordUser = await fetchDiscordUser(tokens.access_token);
    const avatarUrl = getDiscordAvatarUrl(discordUser);
    const username = discordUser.global_name || discordUser.username;
    const discriminator = discordUser.discriminator !== "0" ? discordUser.discriminator : null;
    const expiresAt = new Date(Date.now() + tokens.expires_in * 1000);

    // ─── FLOW A: LINKING DISCORD TO EXISTING ACCOUNT ─────────────────────────
    if (mode === "link") {
      const currentUser = await getCurrentUser();

      // Ensure user is still authenticated and matches the state
      if (!currentUser || (stateUserId && currentUser.id !== stateUserId)) {
        return clearStateCookie(
          NextResponse.redirect(
            new URL(
              resolveTargetUrl(
                "/login?redirect=/dashboard/settings&error=session_expired_during_link"
              )
            )
          )
        );
      }

      // Check if this Discord account is already linked to ANY user
      const existingAccount = await prisma.account.findUnique({
        where: {
          provider_providerAccountId: {
            provider: "discord",
            providerAccountId: discordUser.id,
          },
        },
      });

      if (existingAccount) {
        if (existingAccount.userId === currentUser.id) {
          // Already linked to this user -> update tokens and return
          await prisma.account.update({
            where: { id: existingAccount.id },
            data: {
              username,
              discriminator,
              email: discordUser.email || null,
              avatar: avatarUrl,
              accessToken: tokens.access_token,
              refreshToken: tokens.refresh_token,
              expiresAt,
              scope: tokens.scope,
            },
          });
          return clearStateCookie(
            NextResponse.redirect(
              new URL(resolveTargetUrl("/dashboard/settings?success=discord_already_connected"))
            )
          );
        } else {
          // Discord account is already linked to another application user!
          return clearStateCookie(
            NextResponse.redirect(
              new URL(resolveTargetUrl("/dashboard/settings?error=discord_already_linked"))
            )
          );
        }
      }

      // Link new Discord account to the authenticated user
      await prisma.account.create({
        data: {
          userId: currentUser.id,
          provider: "discord",
          providerAccountId: discordUser.id,
          username,
          discriminator,
          email: discordUser.email || null,
          avatar: avatarUrl,
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
          expiresAt,
          scope: tokens.scope,
        },
      });

      // Sync milestone role for newly linked Discord account
      const guildId = process.env.DISCORD_GUILD_ID;
      if (guildId) {
        const customer = await prisma.storeCustomer.findUnique({
          where: { userId: currentUser.id },
          select: { level: true },
        });
        if (customer && customer.level > 0) {
          syncGuildMemberMilestoneRole(guildId, discordUser.id, customer.level).catch((err: any) =>
            console.error("[Discord OAuth] Failed to sync milestone role on link:", err)
          );
        }
      }

      return clearStateCookie(
        NextResponse.redirect(
          new URL(resolveTargetUrl("/dashboard/settings?success=discord_linked"))
        )
      );
    }

    // ─── FLOW B: DISCORD SIGN IN / REGISTRATION ──────────────────────────────
    // 1. Check if this Discord account is already connected
    const existingAccount = await prisma.account.findUnique({
      where: {
        provider_providerAccountId: {
          provider: "discord",
          providerAccountId: discordUser.id,
        },
      },
      include: {
        user: true,
      },
    });

    if (existingAccount) {
      // Check user account status
      if (existingAccount.user.status !== "ACTIVE") {
        return clearStateCookie(
          NextResponse.redirect(
            new URL(resolveTargetUrl("/login?error=account_suspended"))
          )
        );
      }

      // Update provider tokens & avatar
      await prisma.account.update({
        where: { id: existingAccount.id },
        data: {
          username,
          discriminator,
          email: discordUser.email || null,
          avatar: avatarUrl,
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
          expiresAt,
          scope: tokens.scope,
        },
      });

      // Create session for user (token-only; cookie set on the redirect response below)
      const rawToken = await createSessionToken(existingAccount.user.id, req.headers);

      const defaultTarget = existingAccount.user.role === "ADMIN" ? "/admin" : "/dashboard";
      const target = returnTo || defaultTarget;
      const response = clearStateCookie(
        NextResponse.redirect(new URL(resolveTargetUrl(target, existingAccount.user.role)))
      );
      return setSessionOnResponse(response, rawToken);
    }

    // 2. Account is not linked. Check if a User already exists with the Discord email
    if (discordUser.email) {
      const normalizedEmail = discordUser.email.toLowerCase().trim();
      const existingUserWithEmail = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });

      if (existingUserWithEmail) {
        // PREVENT AUTOMATIC MERGE (Security Requirement 4)
        // Instruct user to sign in with their password and connect Discord from settings
        const encodedEmail = encodeURIComponent(normalizedEmail);
        return clearStateCookie(
          NextResponse.redirect(
            new URL(
              resolveTargetUrl(
                `/login?error=account_exists_link_required&email=${encodedEmail}`
              )
            )
          )
        );
      }
    }

    // 3. New User Registration via Discord
    const userEmail =
      discordUser.email?.toLowerCase().trim() || `${discordUser.id}@discord.user`;

    const newUser = await prisma.user.create({
      data: {
        name: username,
        email: userEmail,
        passwordHash: null, // Passwordless account until set in settings
        emailVerified: Boolean(discordUser.verified),
        image: avatarUrl,
        accounts: {
          create: {
            provider: "discord",
            providerAccountId: discordUser.id,
            username,
            discriminator,
            email: discordUser.email || null,
            avatar: avatarUrl,
            accessToken: tokens.access_token,
            refreshToken: tokens.refresh_token,
            expiresAt,
            scope: tokens.scope,
          },
        },
      },
    });

    // Create session for new user (token-only; cookie set on the redirect response below)
    const rawToken = await createSessionToken(newUser.id, req.headers);

    const target = returnTo || "/dashboard?welcome=discord";
    const response = clearStateCookie(
      NextResponse.redirect(new URL(resolveTargetUrl(target, "CUSTOMER")))
    );
    return setSessionOnResponse(response, rawToken);
  } catch (err: any) {
    console.error("Discord OAuth callback handling error:", err);
    return clearStateCookie(
      NextResponse.redirect(
        new URL(
          resolveTargetUrl(
            `/login?error=${encodeURIComponent(err.message || "discord_auth_failed")}`
          )
        )
      )
    );
  }
}
