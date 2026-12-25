import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCatalogCategories } from "@/lib/data/products-catalog";
import { getProductThumbnail, hasProductThumbnail } from "@/lib/products/thumbnails";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { products: true },
        },
        products: {
          select: {
            id: true,
            title: true,
            slug: true,
            image: true,
            tag: true,
          },
          orderBy: { title: "asc" },
        },
      },
    });

    if (categories && categories.length > 0) {
      const formatted = categories
        .map((c) => {
          const validProducts = c.products
            .filter((p) => hasProductThumbnail(p.slug, p.title))
            .map((p) => ({
              ...p,
              image: getProductThumbnail(p.slug, p.title),
            }));
          return {
            id: c.id,
            name: c.name,
            slug: c.slug,
            color: c.color,
            count: validProducts.length,
            products: validProducts,
          };
        })
        .filter((c) => c.count > 0);
      return NextResponse.json({ categories: formatted });
    }

    return NextResponse.json({ categories: getCatalogCategories() });
  } catch (error) {
    console.warn("Falling back to catalog categories due to DB error:", error);
    return NextResponse.json({ categories: getCatalogCategories() });
  }
}
