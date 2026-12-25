"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface CartItem {
  id: string;
  title: string;
  desc?: string;
  price: number;
  originalPrice?: number;
  image: string;
  tag: string;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addToCart: (product: Omit<CartItem, "quantity">, openDrawer?: boolean) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalCount: number;
  subtotal: number;
  discount: number;
  total: number;
  promoCode: string;
  applyPromo: (code: string) => { success: boolean; message: string };
  removePromo: () => void;
  toast: { message: string; id: number } | null;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const INITIAL_ITEMS: CartItem[] = [];

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(INITIAL_ITEMS);
  const [isOpen, setIsOpen] = useState(false);
  const [promoCode, setPromoCode] = useState<string>("");
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [toast, setToast] = useState<{ message: string; id: number } | null>(null);

  // Load cart from localStorage on client mount if present
  useEffect(() => {
    try {
      const saved = localStorage.getItem("solar_cart_items");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch (e) {
      console.warn("Could not read cart from localStorage", e);
    }
  }, []);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("solar_cart_items", JSON.stringify(items));
    } catch (e) {
      console.warn("Could not save cart to localStorage", e);
    }
  }, [items]);

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);
  const toggleCart = () => setIsOpen((prev) => !prev);

  const showNotification = (message: string) => {
    setToast({ message, id: Date.now() });
    setTimeout(() => {
      setToast((current) => (current && Date.now() - current.id > 2800 ? null : current));
    }, 3000);
  };

  const addToCart = (product: Omit<CartItem, "quantity">, openDrawer: boolean = false) => {
    setItems((prevItems) => {
      const existing = prevItems.find((item) => item.id === product.id);
      if (existing) {
        return prevItems.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevItems, { ...product, quantity: 1 }];
    });

    showNotification(`Added "${product.title}" to cart!`);

    if (openDrawer) {
      setIsOpen(true);
    }
  };

  const removeFromCart = (id: string) => {
    setItems((prevItems) => prevItems.filter((item) => item.id !== id));
    showNotification("Item removed from cart");
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setItems((prevItems) =>
      prevItems.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setItems([]);
    showNotification("Cart cleared");
  };

  const applyPromo = (code: string) => {
    const formatted = code.trim().toUpperCase();
    if (formatted === "SOLAR20" || formatted === "SAVE20") {
      setPromoCode(formatted);
      setDiscountPercent(0.2); // 20%
      return { success: true, message: "20% discount code applied!" };
    }
    if (formatted === "SOLAR10" || formatted === "WELCOME10") {
      setPromoCode(formatted);
      setDiscountPercent(0.1); // 10%
      return { success: true, message: "10% discount code applied!" };
    }
    return { success: false, message: "Invalid coupon code. Try 'SOLAR20'" };
  };

  const removePromo = () => {
    setPromoCode("");
    setDiscountPercent(0);
  };

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = subtotal * discountPercent;
  const total = Math.max(0, subtotal - discount);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart,
        closeCart,
        toggleCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalCount,
        subtotal,
        discount,
        total,
        promoCode,
        applyPromo,
        removePromo,
        toast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
