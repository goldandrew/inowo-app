import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { WalletProvider } from "./components/wallet/WalletProvider";
import TestnetBanner from "./components/TestnetBanner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Inowo — Transparent Event Management on Stellar",
  description: "Every sponsorship, ticket sale, and payout on-chain. Auditable and open to anyone.",
  openGraph: {
    title: "Inowo — Transparent Event Management on Stellar",
    description:
      "Every sponsorship, ticket sale, and payout on-chain. Auditable and open to anyone.",
    siteName: "Inowo",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Inowo — Transparent Event Management on Stellar",
    description:
      "Every sponsorship, ticket sale, and payout on-chain. Auditable and open to anyone.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-2 focus:left-2 focus:rounded focus:bg-slate-900 focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to main content
        </a>
        <WalletProvider>
          <TestnetBanner />
          {children}
        </WalletProvider>
      </body>
    </html>
  );
}
