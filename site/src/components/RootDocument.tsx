import type { Metadata, Viewport } from "next";
import { copy, site } from "@/content/site";
import type { Lang } from "@/content/types";
import "@/app/globals.css";

// Japanese and English pages have a root layout each, so that <html lang> matches the page.

export const rootMetadata = (lang: Lang): Metadata => ({
  metadataBase: new URL(site.url),
  applicationName: copy[lang].appName,
  icons: { icon: "/icon.png", apple: "/apple-touch-icon.png" },
  formatDetection: { telephone: false, email: false, address: false },
});

export const rootViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#151b19" },
  ],
};

export function RootDocument({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
