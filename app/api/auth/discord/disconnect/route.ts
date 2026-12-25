import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch user details including passwordHash and all linked accounts
    const user = await prisma.user.findUnique({
      where: { id: currentUser.id },
      include: {
        accounts: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const discordAccount = user.accounts.find((a) => a.provider === "discord");
    if (!discordAccount) {
      return NextResponse.json(
        { error: "No connected Discord account found" },
        { status: 400 }
      );
    }

    // Safety rule: Cannot disconnect only authentication method
    const hasPassword = Boolean(user.passwordHash);
    const otherProviders = user.accounts.filter((a) => a.provider !== "discord");

    if (!hasPassword && otherProviders.length === 0) {
      return NextResponse.json(
        {
          error:
            "Cannot disconnect Discord because it is your only login method. Please set an account password in Settings before disconnecting.",
        },
        { status: 400 }
      );
    }

    // Delete Discord account link
    await prisma.account.delete({
      where: { id: discordAccount.id },
    });

    return NextResponse.json({
      success: true,
      message: "Discord account successfully disconnected.",
    });
  } catch (err: any) {
    console.error("Error disconnecting Discord account:", err);
    return NextResponse.json(
      { error: "Failed to disconnect Discord account." },
      { status: 500 }
    );
  }
}
