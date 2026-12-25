import { NextResponse } from "next/server";
import { StoreReviewStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const productId = new URL(request.url).searchParams.get("productId");
  if (!productId) return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
  const reviews = await prisma.storeReview.findMany({
    where: { productId, status: StoreReviewStatus.APPROVED },
    orderBy: { createdAt: "desc" },
    include: { customer: { select: { name: true } } },
  });
  return NextResponse.json({ reviews });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to review this product" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const productId = String(body?.productId ?? "");
  const rating = Number(body?.rating);
  const title = String(body?.title ?? "").trim();
  const reviewBody = String(body?.body ?? "").trim();
  if (!productId || !Number.isInteger(rating) || rating < 1 || rating > 5 || reviewBody.length < 10 || reviewBody.length > 2000) {
    return NextResponse.json({ error: "Provide a rating from 1-5 and a review between 10 and 2000 characters" }, { status: 400 });
  }

  const customer = await prisma.storeCustomer.findUnique({ where: { userId: user.id } });
  if (!customer) return NextResponse.json({ error: "Complete a purchase before leaving a review" }, { status: 403 });
  const completedOrder = await prisma.storeOrder.findFirst({
    where: { customerId: customer.id, status: { in: ["COMPLETED", "PROCESSING"] }, items: { some: { productId } } },
    select: { id: true },
    orderBy: { createdAt: "desc" },
  });
  if (!completedOrder) return NextResponse.json({ error: "Only customers who purchased this product can review it" }, { status: 403 });

  try {
    const review = await prisma.storeReview.create({
      data: { productId, customerId: customer.id, orderId: completedOrder.id, rating, title: title || null, body: reviewBody },
      include: { customer: { select: { name: true } } },
    });
    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return NextResponse.json({ error: "You already reviewed this purchase" }, { status: 409 });
    return NextResponse.json({ error: "Unable to save review" }, { status: 500 });
  }
}
