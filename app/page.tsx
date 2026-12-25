import { prisma } from "@/lib/prisma";
import { getCatalogCategories } from "@/lib/data/products-catalog";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Categories from "./components/Categories";
import PopularSubscriptions from "./components/PopularSubscriptions";
import LevelUpBanner from "./components/LevelUpBanner";
import TrendingNow from "./components/TrendingNow";
import WhyChoose from "./components/WhyChoose";
import HowItWorks from "./components/HowItWorks";
import Testimonials from "./components/Testimonials";
import SupportSection from "./components/SupportSection";
import Footer from "./components/Footer";

export const dynamic = "force-dynamic";

export default async function Home() {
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

    initialCategories = cats.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      color: c.color,
      count: c._count.products,
      products: c.products,
    }));
  } catch (err) {
    console.error("Failed to load initial categories on Home:", err);
  }

  if (!initialCategories || initialCategories.length === 0) {
    initialCategories = getCatalogCategories();
  }

  return (
    <>
      <Navbar />

      <main className="flex-1">
        <Hero />

        <Categories initialCategories={initialCategories} />

        <div
          className="w-full h-px"
          style={{
            background:
              "linear-gradient(to right, transparent, var(--border-2), transparent)",
          }}
        />

        <PopularSubscriptions />

        <LevelUpBanner />

        <div
          className="w-full h-px"
          style={{
            background:
              "linear-gradient(to right, transparent, var(--border-2), transparent)",
          }}
        />

        <TrendingNow />

        <WhyChoose />

        <div
          className="w-full h-px"
          style={{
            background:
              "linear-gradient(to right, transparent, var(--border-2), transparent)",
          }}
        />

        <HowItWorks />

        <Testimonials />

        <SupportSection />
      </main>

      <Footer />
    </>
  );
}
