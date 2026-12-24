import type { Metadata } from "next";
import { copy, pathFor, site, type NavKey } from "@/content/site";
import { privacy } from "@/content/privacy";
import { screens, screenURL } from "@/content/screens";
import { terms } from "@/content/terms";
import type { Lang } from "@/content/types";
import { FeaturesAndPrice } from "./FeaturesAndPrice";
import { Hero } from "./Hero";
import { LegalDocument } from "./LegalDocument";
import { PageShell } from "./PageShell";
import { PromiseCards } from "./PromiseCards";
import { Screens } from "./Screens";
import { SupportPage } from "./Support";

// Each page exists in Japanese (/) and English (/en/) (docs/DESIGN_1.4.md §5); these build both from one place.

const text = (lang: Lang, page: NavKey): { title: string; description: string } => {
  const c = copy[lang];
  const titled = (title: string, description: string) => ({ title: `${title} | ${c.appName}`, description });
  switch (page) {
    case "top":
      return lang === "ja"
        ? {
            title: `${c.appName} — 広告なし・サブスクなしの QR コードリーダー`,
            description: "広告なし、サブスクなし。読み取った内容は端末の外に出ない、iPhone と iPad の QR コード・バーコードリーダーです。",
          }
        : {
            title: `${c.appName} — a QR code reader with no ads and no subscription`,
            description: "No ads, no subscription. A QR code and barcode reader for iPhone and iPad where what you scan never leaves your device.",
          };
    case "privacy":
      return titled(privacy[lang].title, privacy[lang].description);
    case "terms":
      return titled(terms[lang].title, terms[lang].description);
    case "support":
      return titled(c.supportTitle, c.supportDescription);
  }
};

export function pageMetadata(lang: Lang, page: NavKey): Metadata {
  const { title, description } = text(lang, page);
  const url = pathFor(lang, page);
  return {
    title,
    description,
    alternates: { canonical: url, languages: { ja: pathFor("ja", page), en: pathFor("en", page), "x-default": pathFor("en", page) } },
    itunes: { appId: site.appStoreURL.split("/id")[1] },
    openGraph: {
      type: "website",
      siteName: copy[lang].appName,
      locale: lang === "ja" ? "ja_JP" : "en_US",
      title,
      description,
      url,
      images: [{ url: `/og/${lang}.jpg`, width: 1200, height: 630, alt: copy[lang].tagline.join(lang === "ja" ? "" : " ") }],
    },
    twitter: { card: "summary_large_image" },
  };
}

/** Tells search engines that the top page is about an app (schema.org SoftwareApplication). */
function AppData({ lang }: { lang: Lang }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: copy[lang].appName,
    url: site.url + pathFor(lang, "top"),
    description: text(lang, "top").description,
    image: `${site.url}/app-icon.png`,
    screenshot: screens[lang].map((s) => site.url + screenURL(lang, s.file)),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "iOS 17, iPadOS 17",
    inLanguage: ["ja", "en"],
    installUrl: site.appStoreURL,
    offers: { "@type": "Offer", price: 0, priceCurrency: "JPY" },
    publisher: { "@type": "Organization", name: "SEVENTHWELL", url: "https://seventh-well.com/" },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function Page({ lang, page }: { lang: Lang; page: NavKey }) {
  return (
    <PageShell lang={lang} active={page}>
      {page === "top" ? (
        <>
          <AppData lang={lang} />
          <Hero lang={lang} />
          <PromiseCards lang={lang} />
          <Screens lang={lang} />
          <FeaturesAndPrice lang={lang} />
        </>
      ) : page === "privacy" ? (
        <LegalDocument doc={privacy[lang]} lang={lang} />
      ) : page === "terms" ? (
        <LegalDocument doc={terms[lang]} lang={lang} />
      ) : (
        <SupportPage lang={lang} />
      )}
    </PageShell>
  );
}
