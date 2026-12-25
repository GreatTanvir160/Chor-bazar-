import type { Metadata } from "next";
import { Inter, Space_Grotesk, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://solarnodebd.com"),
  title: {
    default: "CHOR BAZARplace — Premium Digital Subscriptions & Licenses",
    template: "%s | CHOR BAZARplace",
  },
  description:
    "Your #1 trusted digital marketplace in Bangladesh for Netflix 4K, YouTube Premium, ChatGPT Plus, Discord Nitro, Software Licenses, and Gaming keys at wholesale prices with instant automated delivery.",
  keywords: [
    "CHOR BAZARplace",
    "solarnodebd",
    "digital subscriptions bangladesh",
    "netflix subscription bd",
    "youtube premium bd",
    "chatgpt plus buy bangladesh",
    "software licenses cheap",
    "cheap subscriptions bd",
    "bkash payment subscription",
  ],
  authors: [{ name: "CHOR BAZARplace", url: "https://solarnodebd.com" }],
  creator: "CHOR BAZARplace",
  publisher: "CHOR BAZARplace",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://solarnodebd.com",
    title: "CHOR BAZARplace — Premium Digital Subscriptions & Licenses",
    description:
      "Buy Netflix, YouTube Premium, ChatGPT Plus, Software Keys and Subscriptions with bKash, Nagad, Crypto and instant delivery.",
    siteName: "CHOR BAZARplace",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "CHOR BAZARplace Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CHOR BAZARplace — Premium Digital Subscriptions",
    description: "Instant delivery, 30-day warranty, 24/7 customer support.",
    images: ["/logo.png"],
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  },
  alternates: {
    canonical: "https://solarnodebd.com",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} ${plusJakartaSans.variable} antialiased`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Michroma&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

