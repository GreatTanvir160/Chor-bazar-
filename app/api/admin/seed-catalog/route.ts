import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PRODUCTS_CATALOG } from "@/lib/data/products-catalog";

export const maxDuration = 60;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!process.env.AUTH_SECRET || authHeader !== `Bearer ${process.env.AUTH_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const cleanOld = searchParams.get("clean") === "true";

    // 1. Gather all unique categories
    const categoriesMap = new Map<string, string>();
    for (const p of PRODUCTS_CATALOG) {
      if (!categoriesMap.has(p.categorySlug)) {
        categoriesMap.set(p.categorySlug, p.categoryName);
      }
    }

    // 2. Query existing categories in 1 query
    const existingCats = await prisma.category.findMany();
    const catMap = new Map(existingCats.map((c) => [c.slug, c.id]));

    // Create any missing categories sequentially with sleep
    for (const [slug, name] of categoriesMap.entries()) {
      if (!catMap.has(slug)) {
        const created = await prisma.category.create({
          data: { name, slug },
        });
        catMap.set(slug, created.id);
        await sleep(50);
      }
    }

    // 3. Optional clean old products
    const catalogSlugs = PRODUCTS_CATALOG.map((p) => p.slug);
    let deletedCount = 0;
    if (cleanOld) {
      const del = await prisma.product.deleteMany({
        where: {
          slug: { notIn: catalogSlugs },
        },
      });
      deletedCount = del.count;
      await sleep(100);
    }

    // 4. Upsert or create products in small chunks
    let createdCount = 0;
    let updatedCount = 0;

    for (const item of PRODUCTS_CATALOG) {
      const categoryId = catMap.get(item.categorySlug) || null;
      const minPrice = item.variants[0]?.price || 0;
      const totalStock = item.variants.reduce((acc, v) => acc + (v.stock || 10), 0);

      const details = {
        rating: 5.0,
        bannerBadge: item.tag || "Verified",
        activeViewers: 14,
        soldCountText: "250+ delivered",
        deliveryType: "manual" as const,
        aboutText: item.desc,
        variants: item.variants.map((v) => ({
          id: v.id,
          name: v.name,
          costPrice: v.costPrice,
          price: v.price,
          stock: v.stock,
          isBestValue: v.isBestValue,
        })),
        features: [
          { title: "Instant Delivery", desc: "Fast activation directly to your account or email." },
          { title: "Full Warranty", desc: "100% replacement warranty throughout your subscription period." },
          { title: "Official Access", desc: "Genuine premium subscription without interruptions." },
        ],
        howItWorks: [
          { step: "01", title: "Choose Variant", desc: "Select your desired subscription duration or tier." },
          { step: "02", title: "Complete Payment", desc: "Pay securely via bKash, Nagad, Rocket or Crypto." },
          { step: "03", title: "Receive Activation", desc: "Get your account credentials or invite delivered immediately." },
        ],
      };

      const existing = await prisma.product.findUnique({
        where: { slug: item.slug },
        select: { id: true },
      });

      if (!existing) {
        await prisma.product.create({
          data: {
            title: item.title,
            slug: item.slug,
            desc: item.desc,
            price: minPrice,
            originalPrice: Math.round(minPrice * 1.3),
            image: null,
            tag: item.tag || null,
            rating: 5.0,
            reviews: 18,
            stock: totalStock,
            isFeatured: !!item.isFeatured,
            isTrending: !!item.isTrending,
            categoryId,
            details,
          },
        });
        createdCount++;
      } else {
        await prisma.product.update({
          where: { slug: item.slug },
          data: {
            title: item.title,
            desc: item.desc,
            price: minPrice,
            originalPrice: Math.round(minPrice * 1.3),
            tag: item.tag || null,
            stock: totalStock,
            isFeatured: !!item.isFeatured,
            isTrending: !!item.isTrending,
            categoryId,
            details,
          },
        });
        updatedCount++;
      }

      // Small throttle to avoid hitting session pool limits
      await sleep(40);
    }

    const totalProducts = await prisma.product.count();
    const totalCategories = await prisma.category.count();

    return NextResponse.json({
      success: true,
      summary: {
        createdCount,
        updatedCount,
        deletedOldCount: deletedCount,
        totalProductsInDb: totalProducts,
        totalCategoriesInDb: totalCategories,
      },
    });
  } catch (error: any) {
    console.error("Seed catalog error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to seed catalog" },
      { status: 500 }
    );
  }
}
