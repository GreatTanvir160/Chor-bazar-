"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Search,
  ShoppingBag,
  User,
  ChevronDown,
  X,
  Menu,
  Sparkles,
  Lock,
  ArrowRight,
  Check,
  LogOut,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";
import { FlagBD, FlagUS } from "./CurrencyFlags";
import { getAccountUrl, getAdminUrl } from "@/lib/urls";
import DiscordButton from "./DiscordButton";

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  balance: number;
}

const NAV_LINKS = [
  { name: "Home", href: "/" },
  { name: "Products", href: "/products" },
  { name: "Games", href: "/products?category=gaming" },
  { name: "Reseller", href: "/reseller" },
  { name: "Support", href: "/#footer" },
];

const CURRENCIES = [
  { code: "BDT", symbol: "৳", FlagComponent: FlagBD, label: "বাংলা | BDT" },
  { code: "USD", symbol: "$", FlagComponent: FlagUS, label: "English | USD" },
];

export default function Navbar() {
  const { totalCount, openCart } = useCart();
  const { code: selectedCurrency, setCurrency, symbol: currSymbol, format: formatCurrency } = useCurrency();
  const router = useRouter();
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);

  const isLinkActive = (link: { name: string; href: string }) => {
    if (link.name === "Home") {
      return pathname === "/";
    }
    if (link.name === "Products") {
      return pathname === "/products" || (pathname.startsWith("/products") && !pathname.includes("category=gaming"));
    }
    if (link.name === "Games") {
      return pathname.startsWith("/products") && typeof window !== "undefined" && window.location.search.includes("category=gaming");
    }
    return pathname === link.href;
  };

  const currency = CURRENCIES.find((item) => item.code === selectedCurrency) || CURRENCIES[0];
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [loginMode, setLoginMode] = useState<"login" | "register">("login");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const currencyRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Check auth session on mount
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data.user) setAuthUser(data.user);
      })
      .catch(() => {});
  }, []);

  // Scroll listener for the moving floating pill animation
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 28) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close currency dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setIsCurrencyOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Focus search input when search is opened
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const handleNavbarLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Login failed.");
        setLoginLoading(false);
        return;
      }
      setIsLoginOpen(false);
      setAuthUser(data.user);
      router.refresh();
    } catch {
      setLoginError("Network error. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthUser(null);
    setIsUserMenuOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <>
      <header className={`navbar-wrapper ${isScrolled ? "is-scrolled" : ""}`} id="navbar">
        <div className="navbar-container">
          {/* Ambient glow behind floating navbar */}
          <div className="navbar-ambient-glow" />

          {/* Animated White Light Shimmer Beam */}
          <div className="navbar-white-shimmer" />

          {/* Left: Brand Logo */}
          <a href="/" className="nav-logo flex items-center gap-2.5" id="nav-logo">
            <div className="relative w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
              <Image
                src="/logo.png"
                alt="CHOR BAZARplace Logo"
                width={32}
                height={32}
                priority
                style={{ objectFit: "contain" }}
              />
            </div>
            <span className="font-logo font-bold text-xs tracking-widest text-white hidden sm:inline">
              SOLAR<span className="text-sky-400">.</span>
            </span>
          </a>

          {/* Center: Navigation Links */}
          <nav className="hidden md:flex items-center gap-6" id="nav-links">
            {NAV_LINKS.map((link) => {
              const isActive = isLinkActive(link);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`nav-link ${isActive ? "active" : ""}`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Right: Actions (Currency, Search, Cart, Login) */}
          <div className="nav-actions">
            {/* Currency Selector */}
            <div className="relative" ref={currencyRef}>
              <button
                type="button"
                onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer border border-white/5"
                aria-label="Currency Selector"
              >
                <currency.FlagComponent className="w-4 h-3" />
                <span className="hidden sm:inline font-medium">{currency.label}</span>
                <span className="sm:hidden text-[11px] font-bold">{currency.code}</span>
                <ChevronDown
                  size={12}
                  className={`transition-transform duration-200 text-slate-400 ${
                    isCurrencyOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isCurrencyOpen && (
                <div
                  className="absolute right-0 mt-2 w-44 rounded-xl border border-white/10 shadow-2xl p-1.5 z-50 animate-fade-in"
                  style={{
                    background: "rgba(18, 18, 26, 0.96)",
                    backdropFilter: "blur(16px)",
                  }}
                >
                  {CURRENCIES.map((curr) => {
                    const Flag = curr.FlagComponent;
                    const isSelected = currency.code === curr.code;
                    return (
                      <button
                        key={curr.code}
                        onClick={() => {
                          setCurrency(curr.code as "BDT" | "USD");
                          setIsCurrencyOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                          isSelected
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/25"
                            : "text-slate-300 hover:text-white hover:bg-white/5 border border-transparent"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Flag className="w-4 h-3" />
                          <span>{curr.label}</span>
                        </div>
                        {isSelected && (
                          <Check size={13} className="text-emerald-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Search Icon */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="nav-icon-btn"
              aria-label="Search products"
              title="Search"
            >
              <Search size={17} />
            </button>

            {/* Cart / Shopping Bag Icon */}
            <button
              id="cart-btn"
              onClick={openCart}
              className="nav-icon-btn cursor-pointer"
              aria-label="Shopping Cart"
              title="View Cart"
            >
              <ShoppingBag size={18} />
              {totalCount > 0 && <span className="nav-badge">{totalCount}</span>}
            </button>

            {/* Auth Button: Show user menu if logged in, login button if not */}
            {authUser ? (
              <div className="relative" ref={userMenuRef}>
                <a
                  href={getAccountUrl("/dashboard")}
                  className="btn-nav-login !px-2 sm:!px-3.5"
                  id="user-menu-btn"
                  aria-label="My Dashboard"
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setIsUserMenuOpen(!isUserMenuOpen);
                  }}
                >
                  <div className="w-5 h-5 rounded-full bg-emerald-500/30 border border-emerald-500/60 flex items-center justify-center text-emerald-400 text-[10px] font-bold shrink-0">
                    {authUser.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline max-w-[80px] truncate">{authUser.name.split(" ")[0]}</span>
                  <ChevronDown
                    size={12}
                    className={`transition-transform ${isUserMenuOpen ? "rotate-180" : ""}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsUserMenuOpen(!isUserMenuOpen);
                    }}
                  />
                </a>

                {isUserMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-52 rounded-2xl border border-white/10 shadow-2xl p-2 z-50 animate-fade-in"
                    style={{ background: "rgba(14, 14, 22, 0.97)", backdropFilter: "blur(20px)" }}
                  >
                    <div className="px-3 py-2 mb-1 border-b border-white/5">
                      <p className="text-xs font-semibold text-white truncate">{authUser.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{authUser.email}</p>
                      <p className="text-[10px] text-emerald-400 font-semibold mt-0.5">Balance: {formatCurrency(authUser.balance ?? 0)}</p>
                    </div>

                    <a
                      href={getAccountUrl("/dashboard")}
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <LayoutDashboard size={14} className="text-emerald-400" />
                      <span>My Dashboard</span>
                    </a>

                    {authUser.role === "ADMIN" && (
                      <a
                        href={getAdminUrl("/dashboard")}
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <ShieldCheck size={14} className="text-emerald-400" />
                        <span>Admin Console</span>
                      </a>
                    )}

                    <a
                      href={getAccountUrl("/settings")}
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <Settings size={14} className="text-slate-400" />
                      <span>Account Settings</span>
                    </a>

                    <div className="border-t border-white/5 mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                      >
                        <LogOut size={14} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setIsLoginOpen(true)}
                className="btn-nav-login !px-2.5 sm:!px-4"
                id="login-btn"
                aria-label="Login"
              >
                <User size={14} />
                <span className="hidden sm:inline">Login</span>
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden nav-icon-btn"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <>
            <div
              className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-xs pointer-events-auto z-[-1]"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <div
              className="md:hidden mx-2 sm:mx-4 mt-2 p-4 rounded-2xl border border-white/10 shadow-2xl animate-fade-in-up pointer-events-auto max-h-[calc(100vh-80px)] overflow-y-auto"
              style={{
                background: "rgba(14, 14, 20, 0.97)",
                backdropFilter: "blur(24px)",
              }}
            >
              <div className="flex flex-col gap-1.5 mb-3">
                {NAV_LINKS.map((link) => {
                  const isActive = isLinkActive(link);
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-between ${
                        isActive
                          ? "bg-white/10 text-white font-semibold"
                          : "text-slate-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <span>{link.name}</span>
                      {isActive && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                    </Link>
                  );
                })}
              </div>

              {/* Currency Selector inside Mobile Menu */}
              <div className="pt-3 border-t border-white/10 mb-3">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 px-1">
                  Currency & Region
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {CURRENCIES.map((curr) => {
                    const Flag = curr.FlagComponent;
                    const isSelected = currency.code === curr.code;
                    return (
                      <button
                        key={curr.code}
                        onClick={() => {
                          setCurrency(curr.code as "BDT" | "USD");
                        }}
                        className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400"
                            : "bg-white/5 border-white/5 text-slate-400 hover:text-white"
                        }`}
                      >
                        <Flag className="w-4 h-3" />
                        <span>{curr.code}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* User Account / Auth Section inside Mobile Menu */}
              <div className="pt-3 border-t border-white/10">
                {authUser ? (
                  <div className="space-y-2">
                    <div className="px-3 py-2 rounded-xl bg-white/5 border border-white/5">
                      <div className="text-xs font-semibold text-white truncate">{authUser.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">{authUser.email}</div>
                      <div className="text-[10px] text-emerald-400 font-semibold mt-0.5">
                        Balance: {formatCurrency(authUser.balance ?? 0)}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={getAccountUrl("/dashboard")}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300 font-medium"
                      >
                        <LayoutDashboard size={13} className="text-emerald-400" />
                        <span>Dashboard</span>
                      </a>
                      <button
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          handleLogout();
                        }}
                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-xs text-red-400 font-medium cursor-pointer"
                      >
                        <LogOut size={13} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsLoginOpen(true);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/30 transition-colors cursor-pointer"
                  >
                    <User size={14} />
                    <span>Sign in to your account</span>
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </header>

      {/* Quick Search Overlay Modal */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setIsSearchOpen(false)}
          />
          <div
            className="relative w-full max-w-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden z-10 animate-fade-in-up"
            style={{ background: "#11111a" }}
          >
            <div className="flex items-center px-4 py-3.5 border-b border-white/10">
              <Search size={18} className="text-slate-400 mr-3" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search subscriptions, games, tools..."
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
              />
              <button
                onClick={() => setIsSearchOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-4 text-xs text-slate-400">
              <p className="font-semibold text-slate-300 mb-2">Quick Suggestions:</p>
              <div className="flex flex-wrap gap-2">
                {["GamePass", "Discord Nitro", "Midjourney", "Spotify", "ArmorPlus VPN"].map(
                  (tag) => (
                    <button
                      key={tag}
                      onClick={() => {
                        setSearchQuery(tag);
                        setIsSearchOpen(false);
                        const el = document.getElementById("popular-subscriptions");
                        if (el) el.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300 hover:text-white transition-colors"
                    >
                      {tag}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Login Modal */}
      {isLoginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setIsLoginOpen(false)}
          />
          <div
            className="relative w-full max-w-md rounded-2xl border border-white/10 shadow-2xl p-6 z-10 animate-fade-in-up"
            style={{ background: "#12121c" }}
          >
            <button
              onClick={() => setIsLoginOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-lg"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                <Sparkles size={16} className="text-emerald-400" />
              </div>
              <h3 className="font-bold text-lg text-white">
                {loginMode === "login" ? "Welcome Back" : "Create Account"}
              </h3>
            </div>

            <div className="flex rounded-lg bg-black/40 p-1 mb-5 border border-white/5">
              <button
                type="button"
                onClick={() => setLoginMode("login")}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  loginMode === "login" ? "bg-emerald-500/20 text-emerald-300 font-semibold" : "text-slate-400"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setLoginMode("register")}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  loginMode === "register" ? "bg-emerald-500/20 text-emerald-300 font-semibold" : "text-slate-400"
                }`}
              >
                Register
              </button>
            </div>

            {loginMode === "login" ? (
              <div className="space-y-3.5">
                <DiscordButton mode="login" className="w-full" size="sm" />

                <div className="relative flex items-center justify-center my-3">
                  <div className="border-t border-white/10 w-full" />
                  <span className="bg-[#12121a] px-2.5 text-[10px] text-slate-500 uppercase font-semibold tracking-wider relative">
                    Or with email
                  </span>
                </div>

                <form onSubmit={handleNavbarLogin} className="space-y-3.5">
                  {loginError && (
                    <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-lg">{loginError}</p>
                  )}

                  <div>
                    <label className="text-xs text-slate-300 block mb-1">Email address</label>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-300 block mb-1">Password</label>
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  <div className="text-right">
                    <a
                      href={getAccountUrl("/forgot-password")}
                      onClick={() => setIsLoginOpen(false)}
                      className="text-[11px] text-emerald-400 hover:text-emerald-300"
                    >
                      Forgot password?
                    </a>
                  </div>

                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-lg shadow-emerald-950/40 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {loginLoading ? <RefreshCw size={15} className="animate-spin" /> : <Lock size={15} />}
                    <span>{loginLoading ? "Signing In..." : "Sign In"}</span>
                    {!loginLoading && <ArrowRight size={15} />}
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-400">
                  Create a free account to access digital subscriptions, license keys, and your order history.
                </p>
                <DiscordButton mode="signup" className="w-full" size="sm" />
                <div className="relative flex items-center justify-center my-1">
                  <div className="border-t border-white/10 w-full" />
                  <span className="bg-[#12121a] px-2.5 text-[10px] text-slate-500 uppercase font-semibold tracking-wider relative">
                    Or
                  </span>
                </div>
                <a
                  href={getAccountUrl("/signup")}
                  onClick={() => setIsLoginOpen(false)}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles size={15} />
                  <span>Register with Email</span>
                  <ArrowRight size={15} />
                </a>
                <a
                  href={getAccountUrl("/login")}
                  onClick={() => setIsLoginOpen(false)}
                  className="block text-center text-xs text-slate-400 hover:text-slate-300 pt-1"
                >
                  Already have an account? <span className="text-emerald-400 font-semibold">Sign In</span>
                </a>
              </div>
            )}

            <p className="text-center text-[11px] text-slate-500 mt-4">
              Protected by 256-bit encryption. Instant access guaranteed.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
