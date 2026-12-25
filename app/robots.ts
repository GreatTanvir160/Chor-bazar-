import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://solarnodebd.com").replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/products",
          "/products/*",
          "/product/*",
          "/reseller",
          "/terms",
          "/login",
          "/signup",
        ],
        disallow: [
          "/admin",
          "/admin/*",
          "/admin-login",
          "/dashboard",
          "/dashboard/*",
          "/api/*",
          "/checkout/*",
          "/invoice/*",
          "/verify-email",
          "/reset-password",
          "/forgot-password",
          "/403",
          "/unauthorized-admin",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

