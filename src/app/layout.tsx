import type { Metadata } from "next";
import { Cormorant_Garamond, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { MarketplaceProvider } from "@/components/MarketplaceContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CompareDock } from "@/components/CompareDock";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const cormorantSerif = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Urban Nivas — Find. List. Connect.",
  description:
    "Your hyperlocal two-way property and home services marketplace. Discover opportunities, post offers or requirements, and connect directly.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${cormorantSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <MarketplaceProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CompareDock />
        </MarketplaceProvider>
      </body>
    </html>
  );
}
