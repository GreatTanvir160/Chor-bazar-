"use client";

import React from "react";
import { CartProvider } from "./context/CartContext";
import { CurrencyProvider } from "./context/CurrencyContext";
import CartDrawer from "./components/CartDrawer";
import Toast from "./components/Toast";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CurrencyProvider>
      <CartProvider>
        {children}
        <CartDrawer />
        <Toast />
      </CartProvider>
    </CurrencyProvider>
  );
}
