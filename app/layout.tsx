import type { Metadata, Viewport } from "next";
import { Montserrat, Plus_Jakarta_Sans } from "next/font/google";
import { THEME_SCRIPT } from "@/lib/theme-script";
import { BUSINESS } from "@/lib/business";
import { Welcome } from "@/components/welcome";
import "./globals.css";

const heading = Montserrat({ subsets: ["latin"], variable: "--font-heading", display: "swap" });
const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: { default: `${BUSINESS.name} | Shop in ${BUSINESS.country}`, template: `%s | ${BUSINESS.name}` },
  description: "Shop available and pre-order products with delivery or pickup across Ghana.",
};

export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#fcfbf7" }, { media: "(prefers-color-scheme: dark)", color: "#07140c" }] };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GH" className={`${heading.variable} ${body.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body className="min-h-dvh font-sans antialiased">{children}<Welcome /></body>
    </html>
  );
}
