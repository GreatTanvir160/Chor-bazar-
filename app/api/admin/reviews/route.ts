import { NextResponse } from "next/server";
import { StoreReviewStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

async function requireAdminApi() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return null;
}

export async function GET() {
  const error = await requireAdminApi();
  if (error) return error;
  const reviews = await prisma.storeReview.findMany({
    orderBy: { createdAt: "desc" },
    include: { customer: { select: { name: true, email: true } } },
  });
  return NextResponse.json({ reviews });
}

export async function PATCH(request: Request) {
  const error = await requireAdminApi();
  if (error) return error;
  const body = await request.json().catch(() => null);
  const id = String(body?.id ?? "");
  const status = String(body?.status ?? "").toUpperCase() as StoreReviewStatus;
  if (!id || !Object.values(StoreReviewStatus).includes(status)) return NextResponse.json({ error: "Invalid review update" }, { status: 400 });
  const review = await prisma.storeReview.update({ where: { id }, data: { status } });
  if (status === StoreReviewStatus.APPROVED) {
    try {
      const { notifyReviewApproved } = await import("@/lib/discord/notify");
      await notifyReviewApproved(id);
    } catch (e) {
      console.error("[Admin Reviews API] Discord review notify error:", e);
    }
  }
  return NextResponse.json({ review });
}
