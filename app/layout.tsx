import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

/** Root metadata for the CC-Assistant application. */
export const metadata: Metadata = {
  title: "CC-Assistant",
  description: "Self-hosted scheduling assistant via Gmail and Calendar.",
};

/**
 * Root layout for the Next.js App Router.
 * Wraps all pages with the HTML shell, Inter font, and global styles.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
