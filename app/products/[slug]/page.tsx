import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import ProductDetailClient from "./ProductDetailClient";
import { notFound } from "next/navigation";
import { getCatalogProductBySlug, getRelatedCatalogProducts } from "@/lib/data/products-catalog";
import { getProductThumbnail } from "@/lib/products/thumbnails";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  let product: any = null;
  try {
    product = await prisma.product.findFirst({
      where: { OR: [{ slug }, { id: slug }] },
      select: { title: true, desc: true, slug: true },
    });
  } catch {
    // fallback
  }

  if (!product) {
    product = getCatalogProductBySlug(slug);
  }

  if (!product) {
    return {
      title: "Product Not Found — CHOR BAZARplace",
    };
  }

  const thumb = getProductThumbnail(product.slug, product.title);
  const title = `${product.title} — Instant Delivery & Warranty | CHOR BAZARplace`;
  const description =
    product.description ||
    product.desc ||
    `Buy ${product.title} with instant delivery and 30-day replacement warranty on CHOR BAZARplace. Fast activation 24/7.`;
  const imgUrl = thumb.startsWith("http") ? thumb : `https://solarnodebd.com${thumb.startsWith("/") ? "" : "/"}${thumb}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://solarnodebd.com/products/${product.slug}`,
      images: [{ url: imgUrl, alt: product.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imgUrl],
    },
    alternates: {
      canonical: `https://solarnodebd.com/products/${product.slug}`,
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;

  let product: any = null;
  let relatedProducts: any[] = [];
  let reviews: any[] = [];

  try {
    // Attempt to find product by slug or ID in database
    product = await prisma.product.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
      },
      include: {
        category: true,
        group: true,
      },
    });
  } catch (err) {
    console.warn("DB query error on product page:", err);
  }

  // If not found in database, check catalog fallback
  if (!product) {
    product = getCatalogProductBySlug(slug);
    if (product) {
      relatedProducts = getRelatedCatalogProducts(slug, 4);
    }
  } else {
    // Always use verified public thumbnail
    product.image = getProductThumbnail(product.slug, product.title);

    // Fetch related products for "You may also like"
    try {
      const dbRelated = await prisma.product.findMany({
        where: {
          id: { not: product.id },
          ...(product.categoryId ? { categoryId: product.categoryId } : {}),
        },
        take: 4,
        include: { category: true },
      });
      // Enrich related products with verified thumbnails
      relatedProducts = dbRelated.map((p: any) => ({
        ...p,
        image: getProductThumbnail(p.slug, p.title),
      }));
    } catch (e) {
      console.warn("Could not load related products from DB", e);
      relatedProducts = getRelatedCatalogProducts(slug, 4);
    }

    try {
      const reviewRows = await prisma.storeReview.findMany({
        where: { productId: product.id, status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        include: { customer: { select: { name: true } } },
      });
      reviews = reviewRows.map((review) => ({
        ...review,
        createdAt: review.createdAt.toISOString(),
      }));
    } catch (e) {
      console.warn("Could not load reviews from DB", e);
    }
  }

  // If still not found, return 404
  if (!product) {
    notFound();
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#07070b] text-white">
        <ProductDetailClient
          product={product}
          relatedProducts={relatedProducts}
          reviews={reviews}
        />
      </main>
      <Footer />
    </>
  );
}
