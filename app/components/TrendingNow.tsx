"use client";

import Image from "next/image";
import Link from "next/link";
import { Flame, Star, ShoppingCart, Check, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";

interface ProductItem {
  id: string;
  slug?: string;
  title: string;
  desc: string;
  price: number;
  originalPrice?: number | null;
  image?: string | null;
  tag?: string | null;
  rating?: number;
  reviews?: number;
}

export default function TrendingNow() {
  const { format } = useCurrency();
  const { addToCart } = useCart();
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [trendingList, setTrendingList] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch trending products from database
  useEffect(() => {
    setLoading(true);
    fetch("/api/products?trending=true")
      .then((res) => res.json())
      .then((data) => {
        if (data.products && data.products.length > 0) {
          setTrendingList(data.products.slice(0, 3));
        } else {
          setTrendingList([]);
        }
      })
      .catch(() => setTrendingList([]))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = (product: ProductItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    addToCart({
      id: product.id,
      title: product.title,
      desc: product.desc,
      price: Number(product.price),
      originalPrice: product.originalPrice ? Number(product.originalPrice) : undefined,
      image: product.image || "/logo.png",
      tag: product.tag || "Trending",
    });

    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1200);
  };

  // If loading or no products are marked as trending yet, hide this section gracefully
  if (loading || trendingList.length === 0) {
    return null;
  }

  return (
    <section className="hidden md:block py-10 sm:py-16 px-4 sm:px-6" id="trending-now">
      <div className="max-w-[1280px] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 sm:gap-4 mb-6 sm:mb-10">
          <div>
            <span className="section-label">
              <Flame size={12} />
              On the Radar
            </span>
            <h2 className="section-title">Trending Now</h2>
            <p className="section-subtitle mt-2">
              Community favorites and fast-moving digital licenses selling quickly this week.
            </p>
          </div>
          <a href="#trending-now" className="btn-outline btn-sm whitespace-nowrap self-start sm:self-auto">
            Explore All →
          </a>
        </div>

        {/* 3-column Highlight Cards — horizontal scroll on mobile */}
        <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-none -mx-4 px-4 md:mx-0 md:px-0 md:grid md:grid-cols-3 md:overflow-visible md:pb-0" id="trending-grid">
          {trendingList.map((product, i) => {
            const isAdded = !!addedIds[product.id];
            const productHref = `/products/${product.slug || product.id}`;

            return (
              <div
                className="trending-card p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden group hover:border-red-500/30 transition-all"
                key={product.id || i}
                id={`trending-${i}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="card-tag">{product.tag || "Trending"}</span>
                    <div className="flex items-center gap-1 text-xs">
                      <Star size={12} fill="#f59e0b" stroke="#f59e0b" />
                      <span className="font-semibold text-white">
                        {product.rating || 4.9}
                      </span>
                      <span style={{ color: "var(--text-muted)" }}>
                        ({product.reviews || 100})
                      </span>
                    </div>
                  </div>

                  <Link href={productHref} className="block cursor-pointer">
                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-red-400 transition-colors">
                      {product.title}
                    </h3>
                    <p className="card-desc mb-6">{product.desc}</p>
                  </Link>
                </div>

                <div>
                  <div className="card-image-trending h-40 rounded-xl overflow-hidden relative mb-5 block">
                    <Link href={productHref} className="w-full h-full block">
                      <Image
                        src={product.image || "/logo.png"}
                        alt={product.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        style={{ objectFit: "cover" }}
                      />
                    </Link>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="card-price">{format(Number(product.price))}</span>
                      {product.originalPrice && (
                        <span className="card-original-price ml-2">
                          {format(Number(product.originalPrice))}
                        </span>
                      )}
                    </div>
                    <button
                      className="btn-add-cart cursor-pointer transition-all active:scale-95"
                      aria-label={`Add ${product.title} to cart`}
                      onClick={(e) => handleAdd(product, e)}
                    >
                      {isAdded ? (
                        <>
                          <Check size={13} className="text-white" />
                          Added
                        </>
                      ) : (
                        <>
                          <ShoppingCart size={13} />
                          Add
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
