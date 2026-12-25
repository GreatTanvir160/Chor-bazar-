import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "../prisma";
import { generateSecureToken, hashToken } from "./tokens";

export const SESSION_COOKIE_NAME = "solar_session";
export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
  status: "ACTIVE" | "SUSPENDED" | "DISABLED";
  emailVerified: boolean;
  image: string | null;
  balance: number;
  createdAt: Date;
}

export function resolveCookieDomain(reqHeaders?: Headers): string | undefined {
  if (reqHeaders) {
    const rawHost = reqHeaders.get("x-forwarded-host") || reqHeaders.get("host") || "";
    const hostname = rawHost.split(":")[0].toLowerCase();
    // Only skip cookie domain for exact plain localhost (no subdomains)
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      return undefined;
    }
    if (hostname.endsWith(".localhost")) {
      return ".solarmarketplace.localhost";
    }
  }

  const configuredDomain = process.env.COOKIE_DOMAIN?.trim();
  if (configuredDomain) {
    return configuredDomain;
  }

  if (process.env.NODE_ENV === "production") {
    return ".solarnodebd.com";
  }

  return undefined;
}

/**
 * Create a new authenticated session and set HTTP-only cookie
 */
export async function createSession(userId: string, reqHeaders?: Headers): Promise<string> {
  const rawToken = generateSecureToken(32);
  const sessionToken = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);

  let ipAddress: string | null = null;
  let userAgent: string | null = null;

  if (reqHeaders) {
    ipAddress = reqHeaders.get("x-forwarded-for") || reqHeaders.get("x-real-ip");
    userAgent = reqHeaders.get("user-agent");
  }

  await prisma.session.create({
    data: {
      sessionToken,
      userId,
      expiresAt,
      ipAddress,
      userAgent,
    },
  });

  const cookieDomain = resolveCookieDomain(reqHeaders);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    domain: cookieDomain,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return rawToken;
}

/**
 * Create a session in the database and return the raw token WITHOUT setting a cookie.
 * Use this in Route Handlers that return a NextResponse (e.g. redirects) and need to
 * set the cookie themselves on the response object.
 */
export async function createSessionToken(userId: string, reqHeaders?: Headers): Promise<string> {
  const rawToken = generateSecureToken(32);
  const sessionToken = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);

  let ipAddress: string | null = null;
  let userAgent: string | null = null;

  if (reqHeaders) {
    ipAddress = reqHeaders.get("x-forwarded-for") || reqHeaders.get("x-real-ip");
    userAgent = reqHeaders.get("user-agent");
  }

  await prisma.session.create({
    data: {
      sessionToken,
      userId,
      expiresAt,
      ipAddress,
      userAgent,
    },
  });

  return rawToken;
}

/**
 * Get currently authenticated user from session cookie
 */
export async function getCurrentUser(): Promise<SafeUser | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);

    if (!sessionCookie?.value) {
      return null;
    }

    const hashedToken = hashToken(sessionCookie.value);

    const session = await prisma.session.findUnique({
      where: { sessionToken: hashedToken },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            status: true,
            emailVerified: true,
            image: true,
            balance: true,
            createdAt: true,
          },
        },
      },
    });

    if (!session) {
      cookieStore.delete(SESSION_COOKIE_NAME);
      return null;
    }

    // Check expiration
    if (new Date() > session.expiresAt) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      cookieStore.delete(SESSION_COOKIE_NAME);
      return null;
    }

    // Check user account status
    if (session.user.status !== "ACTIVE") {
      return null;
    }

    return session.user;
  } catch (error) {
    console.error("Error fetching current user session:", error);
    return null;
  }
}

/**
 * Destroy current session and clear cookie
 */
export async function destroySession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);

    if (sessionCookie?.value) {
      const hashedToken = hashToken(sessionCookie.value);
      await prisma.session.deleteMany({
        where: { sessionToken: hashedToken },
      });
    }

    const cookieDomain = resolveCookieDomain();

    cookieStore.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      domain: cookieDomain,
      path: "/",
      maxAge: 0,
    });
  } catch (error) {
    console.error("Error destroying session:", error);
  }
}

/**
 * Server-side guard: Requires authentication, redirects to /login if unauthenticated
 */
export async function requireAuth(returnUrl: string = "/dashboard"): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?redirect=${encodeURIComponent(returnUrl)}`);
  }
  return user;
}

/**
 * Server-side guard: Requires customer role
 */
export async function requireCustomer(): Promise<SafeUser> {
  return requireAuth("/dashboard");
}

/**
 * Server-side guard: Requires admin role, throws or redirects if unauthorized
 */
export async function requireAdmin(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?redirect=${encodeURIComponent("/admin")}`);
  }
  if (user.role !== "ADMIN") {
    redirect("/admin-unauthorized");
  }
  return user;
}
