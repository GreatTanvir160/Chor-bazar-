import type { MetadataRoute } from "next";
import { PRODUCTS_CATALOG } from "@/lib/data/products-catalog";
import { hasProductThumbnail, getProductThumbnail } from "@/lib/products/thumbnails";

export const revalidate = 3600; // Revalidate sitemap every 1 hour (ISR)

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://solarnodebd.com").replace(/\/$/, "");
  const now = new Date();

  // 1. Core High-Priority Static & Public Pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
      images: [`${baseUrl}/logo.png`],
    },
    {
      url: `${baseUrl}/products`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.95,
      images: [`${baseUrl}/logo.png`],
    },
    {
      url: `${baseUrl}/reseller`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/login`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/signup`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  // 2. Category Filtered Catalog Pages
  const categoryPages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/products?category=ott-platforms`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/products?category=ai-tools`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/products?category=productivity-design`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/products?category=vpn-subscriptions`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/products?category=music-audio`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    },
  ];

  // 3. Dynamic Products (Database verified + PRODUCTS_CATALOG fallback)
  const productMap = new Map<
    string,
    { slug: string; title: string; updatedAt: Date }
  >();

  // Add all static catalog products first (always 29 verified items)
  for (const p of PRODUCTS_CATALOG) {
    if (hasProductThumbnail(p.slug, p.title)) {
      productMap.set(p.slug, {
        slug: p.slug,
        title: p.title,
        updatedAt: now,
      });
    }
  }

  // Enrich / augment with live products from PostgreSQL if available
  try {
    const { prisma } = await import("@/lib/prisma");
    const dbProducts = await prisma.product.findMany({
      select: {
        slug: true,
        title: true,
        updatedAt: true,
      },
    });

    for (const p of dbProducts) {
      if (p.slug && hasProductThumbnail(p.slug, p.title)) {
        productMap.set(p.slug, {
          slug: p.slug,
          title: p.title,
          updatedAt: p.updatedAt || now,
        });
      }
    }
  } catch (err) {
    // Database or @prisma/client not available, PRODUCTS_CATALOG is safely used
  }

  const productPages: MetadataRoute.Sitemap = Array.from(productMap.values()).map(
    (product) => {
      const thumb = getProductThumbnail(product.slug, product.title);
      const imageUrl = thumb.startsWith("http")
        ? thumb
        : `${baseUrl}${thumb.startsWith("/") ? "" : "/"}${thumb}`;

      return {
        url: `${baseUrl}/products/${product.slug}`,
        lastModified: product.updatedAt,
        changeFrequency: "daily",
        priority: 0.9,
        images: [imageUrl],
      };
    }
  );

  return [...staticPages, ...categoryPages, ...productPages];
}
