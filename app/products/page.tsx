import { Metadata } from "next";
import { Suspense } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductsClient from "./ProductsClient";
import { prisma } from "@/lib/prisma";
import { getCatalogCategories } from "@/lib/data/products-catalog";
import { getProductThumbnail, hasProductThumbnail } from "@/lib/products/thumbnails";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Products – Every Account and Service | Exudos Market",
  description:
    "The full catalogue: streaming, music, AI, software, gaming and social accounts, priced live with stock shown per listing. Instant delivery after payment.",
};

export default async function ProductsPage() {
  let initialCategories: any[] = [];
  try {
    const cats = await prisma.category.findMany({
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

    initialCategories = cats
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
  } catch (err) {
    console.error("Failed to load initial categories:", err);
  }

  if (!initialCategories || initialCategories.length === 0) {
    initialCategories = getCatalogCategories();
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#08080c] text-slate-100 selection:bg-rose-500/30 selection:text-white">
      <Navbar />
      <main className="flex-1 pt-24 pb-20">
        <Suspense
          fallback={
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
              <div className="w-10 h-10 border-2 border-emerald-500/30 border-t-emerald-400 rounded-full animate-spin" />
              <p className="text-xs text-slate-400 font-medium tracking-wide">
                Loading marketplace catalogue...
              </p>
            </div>
          }
        >
          <ProductsClient initialCategories={initialCategories} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
