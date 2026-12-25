import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ user: null });
    }

    // Fetch user with accounts and password status
    const fullUser = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        emailVerified: true,
        image: true,
        balance: true,
        passwordHash: true,
        createdAt: true,
        accounts: {
          select: {
            id: true,
            provider: true,
            providerAccountId: true,
            username: true,
            email: true,
            avatar: true,
            createdAt: true,
          },
        },
      },
    });

    if (!fullUser) {
      return NextResponse.json({ user: null });
    }

    const { passwordHash, ...userData } = fullUser;

    return NextResponse.json({
      user: {
        ...userData,
        hasPassword: Boolean(passwordHash),
      },
    });
  } catch (error) {
    console.error("Error in /api/auth/me:", error);
    return NextResponse.json({ user: null });
  }
}
