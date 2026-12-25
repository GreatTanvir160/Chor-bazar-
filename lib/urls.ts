/**
 * Centralized URL configuration and helper functions
 * Handles routing between main store, customer account, and admin dashboard
 * across production and local development environments.
 *
 * Local development uses *.solarmarketplace.localhost:3000 subdomains:
 *   - solarmarketplace.localhost:3000         (main store)
 *   - account.solarmarketplace.localhost:3000  (customer dashboard)
 *   - dash.solarmarketplace.localhost:3000     (admin dashboard)
 */

export function getBaseDomain(): string {
  // If running in browser
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    // All localhost variants → solarmarketplace.localhost
    if (host === "localhost" || host === "127.0.0.1" || host.endsWith(".localhost")) {
      return "solarmarketplace.localhost";
    }
    const parts = host.split(".");
    if (parts.length >= 2) {
      return parts.slice(-2).join(".");
    }
    return host;
  }

  // If running on server
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://solarmarketplace.localhost:3000";
  try {
    const url = new URL(appUrl);
    return url.hostname;
  } catch {
    return "solarmarketplace.localhost";
  }
}

export function getMainStoreUrl(path: string = ""): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    const protocol = window.location.protocol;
    const port = window.location.port ? `:${window.location.port}` : "";
    
    // Local development: always use solarmarketplace.localhost
    if (host === "localhost" || host === "127.0.0.1" || host.endsWith(".localhost")) {
      return `${protocol}//solarmarketplace.localhost${port}${cleanPath}`;
    }
    
    // Production: use the configured apex domain.
    const base = getBaseDomain();
    return `${protocol}//${base}${cleanPath}`;
  }

  const envUrl = process.env.NEXT_PUBLIC_APP_URL || "http://solarmarketplace.localhost:3000";
  return `${envUrl.replace(/\/$/, "")}${cleanPath}`;
}

export function getAccountUrl(path: string = ""): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    const protocol = window.location.protocol;
    const port = window.location.port ? `:${window.location.port}` : "";

    // Local development: always use account.solarmarketplace.localhost
    if (host === "localhost" || host === "127.0.0.1" || host.endsWith(".localhost")) {
      return `${protocol}//account.solarmarketplace.localhost${port}${cleanPath}`;
    }

    // Production: use the configured account subdomain.
    const base = getBaseDomain();
    return `${protocol}//account.${base}${cleanPath}`;
  }

  // Server-side: use env var (http://account.solarmarketplace.localhost:3000)
  const envUrl = process.env.NEXT_PUBLIC_ACCOUNT_URL || "http://account.solarmarketplace.localhost:3000";
  const normalizedPath = cleanPath === "/" ? "" : cleanPath;
  return `${envUrl.replace(/\/$/, "")}${normalizedPath}`;
}

export function getAdminUrl(path: string = ""): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    const protocol = window.location.protocol;
    const port = window.location.port ? `:${window.location.port}` : "";

    // Local development: always use dash.solarmarketplace.localhost
    if (host === "localhost" || host === "127.0.0.1" || host.endsWith(".localhost")) {
      return `${protocol}//dash.solarmarketplace.localhost${port}${cleanPath}`;
    }

    // Production: use the configured admin subdomain.
    const base = getBaseDomain();
    return `${protocol}//dash.${base}${cleanPath}`;
  }

  // Server-side: use env var (http://dash.solarmarketplace.localhost:3000)
  const envUrl = process.env.NEXT_PUBLIC_ADMIN_URL || "http://dash.solarmarketplace.localhost:3000";
  const normalizedPath = cleanPath === "/" ? "" : cleanPath;
  return `${envUrl.replace(/\/$/, "")}${normalizedPath}`;
}
