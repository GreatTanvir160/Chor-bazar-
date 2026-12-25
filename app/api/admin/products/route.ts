import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";

async function adminGuard() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}

// GET /api/admin/products — list all products
export async function GET(req: NextRequest) {
  const guard = await adminGuard();
  if (guard) return guard;

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const categoryId = searchParams.get("categoryId") || undefined;
  const groupId = searchParams.get("groupId") || undefined;

  const products = await prisma.product.findMany({
    where: {
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { tag: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(groupId ? { groupId } : {}),
    },
    include: {
      category: { select: { id: true, name: true, slug: true, color: true } },
      group: { select: { id: true, name: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ products });
}

// POST /api/admin/products — create product
export async function POST(req: NextRequest) {
  const guard = await adminGuard();
  if (guard) return guard;

  const body = await req.json();
  const { title, desc, price, originalPrice, image, tag, stock, categoryId, groupId, details, isFeatured, isTrending } = body;

  if (!title || !desc || price === undefined) {
    return NextResponse.json({ error: "title, desc, and price are required" }, { status: 400 });
  }

  // Generate slug from title
  const baseSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();

  // Ensure slug uniqueness
  let slug = baseSlug;
  let count = 0;
  while (await prisma.product.findUnique({ where: { slug } })) {
    count++;
    slug = `${baseSlug}-${count}`;
  }

  const product = await prisma.product.create({
    data: {
      title,
      slug,
      desc,
      price: parseFloat(price),
      originalPrice: originalPrice ? parseFloat(originalPrice) : null,
      image: image || null,
      tag: tag || null,
      stock: stock !== undefined ? parseInt(stock) : 10,
      isFeatured: Boolean(isFeatured),
      isTrending: Boolean(isTrending),
      categoryId: categoryId || null,
      groupId: groupId || null,
      details: details || null,
    },
    include: {
      category: { select: { id: true, name: true, slug: true, color: true } },
      group: { select: { id: true, name: true, slug: true } },
    },
  });

  return NextResponse.json({ product }, { status: 201 });
}
