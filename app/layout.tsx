// ============================================================
// Cybertrunk Investment – Root Layout
// ============================================================

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Cybertrunk Investment | Automatic Bi-Daily Profit Compound Engine",
  description:
    "Grow your investments automatically every 2 days with Cybertrunk Investment's verified micro-compounding plans. Premium 1.2% - 3.0% yield per cycle.",
  keywords: ["Cybertrunk Investment", "investment", "yield", "compound interest", "fintech", "passives"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light scroll-smooth">
      <body
        className={`${inter.variable} font-sans antialiased bg-slate-950 text-slate-100 min-h-screen flex flex-col`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
