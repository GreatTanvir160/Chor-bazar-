import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!process.env.AUTH_SECRET || authHeader !== `Bearer ${process.env.AUTH_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const targetEmail = (body.email || "hasibranhan2122@gmail.com").toLowerCase().trim();
    const targetPassword = body.password || "SolarAdmin2026!";
    const passwordHash = await hashPassword(targetPassword);

    const existing = await prisma.user.findUnique({
      where: { email: targetEmail },
    });

    if (existing) {
      const updated = await prisma.user.update({
        where: { email: targetEmail },
        data: {
          role: "ADMIN",
          status: "ACTIVE",
          emailVerified: true,
          passwordHash,
        },
      });
      return NextResponse.json({
        success: true,
        action: "updated",
        user: { id: updated.id, email: updated.email, role: updated.role },
      });
    } else {
      const created = await prisma.user.create({
        data: {
          name: body.name || "Hasib",
          email: targetEmail,
          passwordHash,
          role: "ADMIN",
          status: "ACTIVE",
          emailVerified: true,
        },
      });
      return NextResponse.json({
        success: true,
        action: "created",
        user: { id: created.id, email: created.email, role: created.role },
      });
    }
  } catch (error: any) {
    console.error("Init admin error:", error);
    return NextResponse.json({ error: error.message || "Failed to update admin" }, { status: 500 });
  }
}

