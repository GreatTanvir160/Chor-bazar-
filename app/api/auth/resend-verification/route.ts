import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resendVerificationSchema } from "@/lib/validations/auth";
import { generateSecureToken, hashToken } from "@/lib/auth/tokens";
import { emailService } from "@/lib/email";
import { checkRateLimit } from "@/lib/auth/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "unknown-ip";
    const body = await req.json();

    const result = resendVerificationSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: "Please provide a valid email address" }, { status: 400 });
    }

    const { email } = result.data;
    const normalizedEmail = email.toLowerCase().trim();

    // Rate limit per IP + email
    const rateCheck = checkRateLimit(`resend:${ip}:${normalizedEmail}`, 3, 10 * 60 * 1000);
    if (!rateCheck.success) {
      return NextResponse.json(
        { error: "Too many verification requests. Please wait a few minutes before trying again." },
        { status: 429 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    // If user exists and is not yet verified, issue new token
    if (user && !user.emailVerified) {
      // Remove old tokens
      await prisma.verificationToken.deleteMany({
        where: { userId: user.id },
      });

      const rawToken = generateSecureToken(32);
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

      await prisma.verificationToken.create({
        data: {
          tokenHash,
          userId: user.id,
          expiresAt,
        },
      });

      await emailService.sendVerificationEmail(user.email, user.name, rawToken);
    }

    // Always return generic success to prevent account enumeration
    return NextResponse.json({
      success: true,
      message: "If an unverified account exists with that email address, a new verification link has been sent.",
    });
  } catch (error) {
    console.error("Resend verification error:", error);
    return NextResponse.json(
      { error: "Failed to process request. Please try again." },
      { status: 500 }
    );
  }
}
