import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/auth/tokens";
import { emailService } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const { token } = await req.json();

    if (!token || typeof token !== "string") {
      return NextResponse.json(
        { error: "Verification token is required" },
        { status: 400 }
      );
    }

    const tokenHash = hashToken(token);

    const record = await prisma.verificationToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record) {
      return NextResponse.json(
        { error: "Invalid or already used verification token." },
        { status: 400 }
      );
    }

    if (new Date() > record.expiresAt) {
      // Invalidate expired token
      await prisma.verificationToken.delete({ where: { id: record.id } });
      return NextResponse.json(
        { error: "This verification link has expired. Please request a new verification email." },
        { status: 400 }
      );
    }

    // Mark user email verified
    await prisma.user.update({
      where: { id: record.userId },
      data: { emailVerified: true },
    });

    // Invalidate token
    await prisma.verificationToken.delete({ where: { id: record.id } });

    // Send welcome email
    await emailService.sendWelcomeEmail(record.user.email, record.user.name);

    return NextResponse.json({
      success: true,
      message: "Your email has been verified successfully. You may now log in to your account.",
    });
  } catch (error) {
    console.error("Email verification error:", error);
    return NextResponse.json(
      { error: "Failed to verify email. Please try again later." },
      { status: 500 }
    );
  }
}
