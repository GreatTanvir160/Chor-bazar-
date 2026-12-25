"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type CurrencyCode = "BDT" | "USD";

interface CurrencyContextValue {
  code: CurrencyCode;
  symbol: string;
  exchangeRate: number;
  fromBase: (amount: number) => number;
  format: (amount: number) => string;
  setCurrency: (code: CurrencyCode) => void;
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

// Fixed exchange rate: 1 USD = 121 BDT
const USD_EXCHANGE_RATE = 121;

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [code, setCode] = useState<CurrencyCode>(() => {
    if (typeof window === "undefined") return "BDT";

    // 1. Check if user already has an explicit preference stored
    const saved = window.localStorage.getItem("solar_currency");
    if (saved === "USD" || saved === "BDT") {
      return saved;
    }

    // Default to BDT as primary currency
    return "BDT";
  });

  const setCurrency = (next: CurrencyCode) => {
    setCode(next);
    try {
      localStorage.setItem("solar_currency", next);
      localStorage.setItem("solar_currency_manual", "true");
    } catch {
      // Ignore localStorage errors
    }
  };

  const symbol = code === "BDT" ? "৳" : "$";
  const exchangeRate = USD_EXCHANGE_RATE;
  const fromBase = (amount: number) => (code === "BDT" ? amount : amount / exchangeRate);
  const format = (amount: number) => {
    const val = Number(amount) || 0;
    const isNegative = val < 0;
    const converted = fromBase(Math.abs(val));
    return `${isNegative ? "-" : ""}${symbol}${converted.toFixed(2)}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        code,
        symbol,
        exchangeRate,
        fromBase,
        format,
        setCurrency,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error("useCurrency must be used within CurrencyProvider");
  return context;
}
