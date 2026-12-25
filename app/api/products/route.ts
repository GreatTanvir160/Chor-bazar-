import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { filterCatalogProducts } from "@/lib/data/products-catalog";
import { getProductThumbnail, hasProductThumbnail } from "@/lib/products/thumbnails";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const categorySlug = searchParams.get("category");
  const groupSlug = searchParams.get("group");
  const search = searchParams.get("search");
  const featured = searchParams.get("featured");
  const trending = searchParams.get("trending");
  const sort = searchParams.get("sort") || "featured";

  try {
    let orderBy: any = { createdAt: "desc" };
    if (sort === "price_asc") {
      orderBy = { price: "asc" };
    } else if (sort === "price_desc") {
      orderBy = { price: "desc" };
    } else if (sort === "name") {
      orderBy = { title: "asc" };
    } else if (sort === "newest") {
      orderBy = { createdAt: "desc" };
    } else if (sort === "best") {
      orderBy = [{ isFeatured: "desc" }, { rating: "desc" }, { createdAt: "desc" }];
    } else if (sort === "featured") {
      orderBy = [{ isFeatured: "desc" }, { createdAt: "desc" }];
    }

    const products = await prisma.product.findMany({
      where: {
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: "insensitive" } },
                { desc: { contains: search, mode: "insensitive" } },
                { tag: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
        ...(categorySlug && categorySlug !== "all"
          ? {
              OR: [
                { category: { slug: categorySlug } },
                { categoryId: categorySlug },
              ],
            }
          : {}),
        ...(groupSlug && groupSlug !== "all"
          ? {
              group: { slug: groupSlug },
            }
          : {}),
        ...(featured === "true" ? { isFeatured: true } : {}),
        ...(trending === "true" ? { isTrending: true } : {}),
      },
      include: {
        category: true,
        group: true,
      },
      orderBy,
    });

    if (products && products.length > 0) {
      // ONLY keep products that have a dedicated thumbnail in public folder!
      const validProducts = products.filter((p) => hasProductThumbnail(p.slug, p.title));
      const enriched = validProducts.map((p) => ({
        ...p,
        // Override with verified public thumbnail to fix any corrupt/mismatched DB image URLs
        image: getProductThumbnail(p.slug, p.title),
      }));
      return NextResponse.json({ products: enriched });
    }

    // Fallback to catalog if DB is empty
    const fallbackProducts = filterCatalogProducts(categorySlug, search, featured, trending);
    return NextResponse.json({ products: fallbackProducts });
  } catch (error) {
    console.warn("Falling back to products catalog due to DB error:", error);
    const fallbackProducts = filterCatalogProducts(categorySlug, search, featured, trending);
    return NextResponse.json({ products: fallbackProducts });
  }
}
