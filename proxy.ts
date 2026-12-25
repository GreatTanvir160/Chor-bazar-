import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get("solar_session");

  // Bypass Next.js internals, static files, and API routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".") // favicon.ico, images, logos
  ) {
    return NextResponse.next();
  }

  // Extract hostname and normalize (strip port if present)
  const host =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "";
  const hostname = host.split(":")[0].toLowerCase();
  const protocol = request.nextUrl.protocol || "http:";

  const isLocal = hostname.includes("localhost") || hostname === "127.0.0.1";
  const parts = hostname.split(".");
  const apexDomain = parts.length >= 2 ? parts.slice(-2).join(".") : "solarnodebd.com";

  const mainHost = isLocal
    ? `solarmarketplace.localhost:${request.nextUrl.port || "3000"}`
    : apexDomain;
  const adminHost = isLocal
    ? `dash.solarmarketplace.localhost:${request.nextUrl.port || "3000"}`
    : `dash.${apexDomain}`;
  const accountHost = isLocal
    ? `account.solarmarketplace.localhost:${request.nextUrl.port || "3000"}`
    : `account.${apexDomain}`;

  // Subdomain classifications
  const isAdminHost =
    hostname === `dash.${apexDomain}` ||
    hostname === "dash.localhost" ||
    hostname.startsWith("dash.");

  const isAccountHost =
    hostname === `account.${apexDomain}` ||
    hostname === "account.localhost" ||
    hostname.startsWith("account.");

  // =========================================================================
  // 1. ADMIN APPLICATION (dash.solarnodebd.com / dash.localhost)
  // =========================================================================
  if (isAdminHost) {
    // Root redirects to /dashboard
    if (pathname === "/") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // Admin Logout route
    if (pathname === "/logout") {
      const loginUrl = new URL("/login", request.url);
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete("solar_session");
      return response;
    }

    // Admin Login page (renders isolated admin login experience)
    if (pathname === "/login") {
      return NextResponse.rewrite(new URL("/admin-login", request.url));
    }

    // Unauthenticated access to any admin route redirects to /login
    if (!sessionCookie?.value) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Rewrite admin routes internally
    // e.g. /dashboard -> /admin, /orders -> /admin/orders, /customers -> /admin/customers
    if (pathname === "/dashboard") {
      return NextResponse.rewrite(new URL("/admin", request.url));
    }

    if (pathname.startsWith("/admin")) {
      return NextResponse.next();
    }

    // Let the unauthorized page pass through without rewriting
    if (pathname === "/admin-unauthorized") {
      return NextResponse.next();
    }

    // Rewrite any other path to /admin/:path
    return NextResponse.rewrite(new URL(`/admin${pathname}`, request.url));
  }

  // =========================================================================
  // 2. CUSTOMER APPLICATION (account.solarnodebd.com / account.localhost)
  // =========================================================================
  if (isAccountHost) {
    // Root redirects to /dashboard
    if (pathname === "/") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // Customer Logout route
    if (pathname === "/logout") {
      const redirectUrl = `${protocol}//${mainHost}/`;
      const response = NextResponse.redirect(new URL(redirectUrl));
      response.cookies.delete("solar_session");
      return response;
    }

    // Public customer auth pages allowed without session
    const isPublicAuthRoute =
      pathname === "/login" ||
      pathname === "/signup" ||
      pathname.startsWith("/verify-email") ||
      pathname.startsWith("/forgot-password") ||
      pathname.startsWith("/reset-password");

    if (isPublicAuthRoute) {
      // If already authenticated and visiting login/signup, redirect to dashboard
      if (sessionCookie?.value && (pathname === "/login" || pathname === "/signup")) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
      return NextResponse.next();
    }

    // Block admin access on customer subdomain
    if (pathname.startsWith("/admin")) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // Protected customer routes require session
    if (!sessionCookie?.value) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Direct dashboard requests
    if (pathname === "/dashboard") {
      return NextResponse.rewrite(new URL("/dashboard", request.url));
    }

    // Rewrites for customer top-level paths into /dashboard sub-routes:
    // /orders -> /dashboard/orders
    // /subscriptions -> /dashboard/subscriptions
    // /settings -> /dashboard/settings
    // /products -> /dashboard/products
    // /payments -> /dashboard/payments
    // /wishlist -> /dashboard/wishlist
    // /coupons -> /dashboard/coupons
    if (
      pathname.startsWith("/orders") ||
      pathname.startsWith("/subscriptions") ||
      pathname.startsWith("/settings") ||
      pathname.startsWith("/products") ||
      pathname.startsWith("/payments") ||
      pathname.startsWith("/wishlist") ||
      pathname.startsWith("/coupons")
    ) {
      return NextResponse.rewrite(new URL(`/dashboard${pathname}`, request.url));
    }

    return NextResponse.next();
  }

  // =========================================================================
  // 3. MAIN STORE (solarnodebd.com / solarmarketplace.localhost:3000)
  // =========================================================================

  // Redirect plain localhost to solarmarketplace.localhost for proper subdomain routing
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    const port = request.nextUrl.port || "3000";
    return NextResponse.redirect(
      new URL(`${protocol}//solarmarketplace.localhost:${port}${pathname}${request.nextUrl.search}`)
    );
  }

  // Redirect any attempt to access /admin directly on main store to admin subdomain
  if (pathname.startsWith("/admin")) {
    return NextResponse.redirect(
      new URL(`${protocol}//${adminHost}/dashboard`)
    );
  }

  // Redirect any attempt to access /dashboard directly on main store to account subdomain
  if (pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(
      new URL(`${protocol}//${accountHost}${pathname}`)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
