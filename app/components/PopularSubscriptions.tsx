"use client";

import Image from "next/image";
import Link from "next/link";
import { Star, ShoppingCart, Sparkles, Check, Loader2, PackagePlus } from "lucide-react";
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

export default function PopularSubscriptions() {
  const { addToCart } = useCart();
  const { format } = useCurrency();
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [productList, setProductList] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch featured products from database (or fall back to all DB products)
  useEffect(() => {
    setLoading(true);
    fetch("/api/products?featured=true")
      .then((res) => res.json())
      .then((data) => {
        if (data.products && data.products.length > 0) {
          setProductList(data.products);
          setLoading(false);
        } else {
          // If no products explicitly featured, load any products created in the DB
          fetch("/api/products")
            .then((res) => res.json())
            .then((allData) => {
              if (allData.products && allData.products.length > 0) {
                setProductList(allData.products);
              } else {
                setProductList([]);
              }
            })
            .catch(() => setProductList([]))
            .finally(() => setLoading(false));
        }
      })
      .catch(() => {
        setProductList([]);
        setLoading(false);
      });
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
      tag: product.tag || "Instant",
    });

    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1200);
  };

  return (
    <section className="py-16 px-6" id="popular-subscriptions">
      <div className="max-w-[1280px] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <span className="section-label">
              <Sparkles size={12} />
              Hot Picks
            </span>
            <h2 className="section-title">Popular Subscriptions</h2>
            <p className="section-subtitle mt-2">
              High-demand digital licenses & subscriptions with unmatched pricing, delivered in minutes.
            </p>
          </div>
          {productList.length > 0 && (
            <a href="#popular-subscriptions" className="btn-outline btn-sm whitespace-nowrap">
              View All ({productList.length}) →
            </a>
          )}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-500">
            <Loader2 size={24} className="animate-spin text-rose-500 mr-3" />
            <span className="text-xs">Loading products...</span>
          </div>
        ) : productList.length === 0 ? (
          /* Empty State when no products in DB */
          <div className="text-center py-16 px-6 rounded-2xl bg-[#0f0f18] border border-[#1e1e2d]">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-3 text-amber-400">
              <Sparkles size={22} />
            </div>
            <h3 className="text-white font-bold text-base">Your Product Showcase Ready</h3>
            <p className="text-slate-400 text-xs mt-1 max-w-sm mx-auto">
              All demo items have been removed. Add your real products in the Admin Panel to display them here!
            </p>
            <Link
              href="/admin/products/new/edit"
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white text-xs font-semibold hover:from-red-500 hover:to-rose-500 transition-all shadow-lg shadow-rose-950/40"
            >
              <PackagePlus size={14} /> Add Your First Product
            </Link>
          </div>
        ) : (
          /* Product Grid */
          /* 2 columns on mobile phones, 3 on tablet, 4 on desktop */
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6" id="products-grid">
            {productList.map((product, i) => {
              const isAdded = !!addedIds[product.id];
              const productHref = `/products/${product.slug || product.id}`;

              return (
                <div className="product-card flex flex-col justify-between" key={product.id || i} id={`product-${i}`}>
                  <div>
                    <Link href={productHref} className="card-image block cursor-pointer relative aspect-[4/3] sm:aspect-[16/10]">
                      <Image
                        src={product.image || "/logo.png"}
                        alt={product.title}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        style={{ objectFit: "cover" }}
                      />
                      <span className="absolute top-2 left-2 card-tag !text-[9px] sm:!text-[0.68rem] !py-0.5 !px-1.5 sm:!py-1 sm:!px-2 shadow-md">
                        {product.tag || "Instant"}
                      </span>
                    </Link>
                    <Link href={productHref} className="card-body block cursor-pointer p-2.5 sm:p-4">
                      <h3 className="card-title hover:text-emerald-400 transition-colors cursor-pointer text-xs sm:text-[0.95rem] font-bold line-clamp-1 mb-1">
                        {product.title}
                      </h3>
                      <p className="card-desc text-[11px] sm:text-[0.78rem] line-clamp-2 hidden sm:block">
                        {product.desc}
                      </p>
                      <div className="flex items-center gap-1 mt-1 sm:mt-2">
                        <div className="flex items-center gap-0.5">
                          <Star size={11} fill="#f59e0b" stroke="#f59e0b" />
                        </div>
                        <span className="text-[10px] sm:text-[0.7rem] font-medium text-amber-400">
                          {(product.rating || 4.9).toFixed(1)}
                        </span>
                        <span className="text-[9px] sm:text-[0.7rem] text-slate-500">
                          ({product.reviews || 100})
                        </span>
                      </div>
                    </Link>
                  </div>

                  <div className="card-footer p-2.5 sm:p-4 flex items-center justify-between border-t border-[#1e1e2e]">
                    <div className="flex flex-col min-w-0">
                      <span className="card-price text-sm sm:text-base font-extrabold text-emerald-400">
                        {format(Number(product.price))}
                      </span>
                      {product.originalPrice && (
                        <span className="text-[10px] sm:text-xs text-slate-500 line-through">
                          {format(Number(product.originalPrice))}
                        </span>
                      )}
                    </div>
                    <button
                      className="btn-add-cart cursor-pointer transition-all active:scale-95 !p-1.5 sm:!py-2 sm:!px-3.5 !rounded-lg"
                      aria-label={`Add ${product.title} to cart`}
                      onClick={(e) => handleAdd(product, e)}
                    >
                      {isAdded ? (
                        <>
                          <Check size={13} className="text-white" />
                          <span className="hidden sm:inline">Added</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart size={13} />
                          <span className="hidden sm:inline">Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
