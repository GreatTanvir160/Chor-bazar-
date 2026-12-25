import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  // Read geolocation headers provided by Vercel Edge / Cloudflare
  const countryHeader =
    request.headers.get("x-vercel-ip-country") ||
    request.headers.get("cf-ipcountry") ||
    request.headers.get("x-country-code") ||
    "";

  const country = countryHeader.toUpperCase().trim();
  const isBD = country === "BD";
  // If country is detected and is NOT Bangladesh, recommend USD; otherwise default to BDT
  const recommendedCurrency = country && !isBD ? "USD" : "BDT";

  return NextResponse.json(
    {
      country: country || "UNKNOWN",
      isBD,
      recommendedCurrency,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}

