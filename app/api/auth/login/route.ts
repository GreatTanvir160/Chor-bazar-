import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations/auth";
import { verifyPassword } from "@/lib/auth/password";
import {
  createSessionToken,
  resolveCookieDomain,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { getAccountUrl, getAdminUrl } from "@/lib/urls";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "unknown-ip";
    const body = await req.json();

    const rateCheck = checkRateLimit(`login:${ip}`, 10, 5 * 60 * 1000); // 10 attempts per 5 mins
    if (!rateCheck.success) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait 5 minutes before trying again." },
        { status: 429 }
      );
    }

    const result = loginSchema.safeParse(body);
    if (!result.success) {
      const firstError = result.error.issues[0]?.message || "Invalid input";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const { email, password } = result.data;
    const normalizedEmail = email.toLowerCase().trim();

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Check if account was created through OAuth without password
    if (!user.passwordHash) {
      return NextResponse.json(
        {
          error:
            "This account was created with Discord. Please sign in with Discord, or set a password in Account Settings.",
        },
        { status: 401 }
      );
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Check account status
    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "Your account is currently suspended or disabled. Please contact support." },
        { status: 403 }
      );
    }

    // If admin login is requested, strictly check ADMIN role
    if (result.data.requiredRole === "ADMIN" && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Access denied. Administrator privileges are required to access this portal." },
        { status: 403 }
      );
    }

    // Check email verification
    if (!user.emailVerified) {
      return NextResponse.json(
        {
          error: "Please verify your email address before logging in.",
          unverified: true,
          email: user.email,
        },
        { status: 403 }
      );
    }

    // Create session token (DB record only — cookie set on response below)
    const rawToken = await createSessionToken(user.id, req.headers);

    // Role-based redirect to the correct subdomain (full URL)
    const redirectTo = user.role === "ADMIN"
      ? getAdminUrl("/dashboard")
      : getAccountUrl("/dashboard");

    // Build response and manually set the session cookie on the NextResponse object
    const cookieDomain = resolveCookieDomain(req.headers);
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      redirectTo,
    });

    response.cookies.set(SESSION_COOKIE_NAME, rawToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      domain: cookieDomain,
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return response;
  } catch (error: any) {
    console.error("Login error:", error);
    const msg = error?.message || "";
    if (
      msg.includes("Authentication failed") ||
      msg.includes("credentials") ||
      msg.includes("Can't reach database server") ||
      msg.includes("EMAXCONNSESSION")
    ) {
      return NextResponse.json(
        {
          error:
            "Database connection error. Please verify your Supabase database password in the dashboard settings.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "An unexpected error occurred during login. Please try again." },
      { status: 500 }
    );
  }
}
