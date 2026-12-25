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

// GET /api/admin/products/[id] — fetch a single product
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  console.log("[DEBUG API] GET /api/admin/products/[id] hit!", req.url);
  const guard = await adminGuard();
  if (guard) return guard;

  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true, slug: true, color: true } },
      group: { select: { id: true, name: true, slug: true } },
    },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ product });
}

// PUT /api/admin/products/[id] — update product
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await adminGuard();
  if (guard) return guard;

  const { id } = await params;
  const body = await req.json();
  const { title, desc, price, originalPrice, image, tag, stock, categoryId, groupId, details, isFeatured, isTrending } = body;

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  // Rebuild slug if title changed (and no explicit slug provided)
  let slug = body.slug || existing.slug;
  if (title && title !== existing.title && !body.slug) {
    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
    slug = baseSlug;
    let count = 0;
    while (true) {
      const conflict = await prisma.product.findUnique({ where: { slug } });
      if (!conflict || conflict.id === id) break;
      count++;
      slug = `${baseSlug}-${count}`;
    }
  }

  // Merge details if provided
  let mergedDetails: any = undefined;
  if (details !== undefined) {
    const existingDetails =
      typeof existing.details === "object" && existing.details !== null
        ? (existing.details as Record<string, any>)
        : {};
    mergedDetails =
      typeof details === "object" && details !== null
        ? { ...existingDetails, ...details }
        : details;
  }

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(slug !== undefined && { slug }),
      ...(desc !== undefined && { desc }),
      ...(price !== undefined && { price: parseFloat(String(price)) }),
      ...(originalPrice !== undefined && {
        originalPrice: originalPrice ? parseFloat(String(originalPrice)) : null,
      }),
      ...(image !== undefined && { image: image || null }),
      ...(tag !== undefined && { tag: tag || null }),
      ...(stock !== undefined && { stock: parseInt(String(stock)) || 0 }),
      ...(isFeatured !== undefined && { isFeatured: Boolean(isFeatured) }),
      ...(isTrending !== undefined && { isTrending: Boolean(isTrending) }),
      ...(categoryId !== undefined && { categoryId: categoryId || null }),
      ...(groupId !== undefined && { groupId: groupId || null }),
      ...(mergedDetails !== undefined && { details: mergedDetails }),
    },
    include: {
      category: { select: { id: true, name: true, slug: true, color: true } },
      group: { select: { id: true, name: true, slug: true } },
    },
  });

  // Notify Discord if stock changed
  if (stock !== undefined && parseInt(String(stock)) !== existing.stock) {
    try {
      const { notifyStockUpdated } = await import("@/lib/discord/notify");
      const user = await getCurrentUser();
      await notifyStockUpdated({
        productId: product.id,
        productName: product.title,
        previousStock: existing.stock,
        newStock: product.stock,
        updatedBy: user?.name || "Admin",
      });
    } catch (e) {
      console.error("[Admin Products API] Stock notify error:", e);
    }
  }

  return NextResponse.json({ product });
}

// DELETE /api/admin/products/[id] — delete product
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await adminGuard();
  if (guard) return guard;

  const { id } = await params;

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  await prisma.product.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
