import type { Metadata, Viewport } from "next";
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

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#faf7f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      style={{ colorScheme: "light", backgroundColor: "#faf7f2" }}
      className={`${geistSans.variable} ${geistMono.variable} ${cormorantSerif.variable} h-full bg-[#faf7f2] text-[#1e1b18] antialiased`}
    >
      <body
        style={{ backgroundColor: "#faf7f2", color: "#1e1b18" }}
        className="min-h-full flex flex-col bg-[#faf7f2] text-[#1e1b18]"
      >
        <MarketplaceProvider>
          <Navbar />
          <main className="flex-1 bg-[#faf7f2] text-[#1e1b18]">{children}</main>
          <Footer />
          <CompareDock />
        </MarketplaceProvider>
      </body>
    </html>
  );
}
