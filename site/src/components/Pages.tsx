import type { Metadata } from "next";
import { copy, pathFor, type NavKey } from "@/content/site";
import { privacy } from "@/content/privacy";
import { terms } from "@/content/terms";
import type { Lang } from "@/content/types";
import { FeaturesAndPrice } from "./FeaturesAndPrice";
import { Hero } from "./Hero";
import { LegalDocument } from "./LegalDocument";
import { PageShell } from "./PageShell";
import { PromiseCards } from "./PromiseCards";
import { SupportPage } from "./Support";

// Each page exists in Japanese (/) and English (/en/) (docs/DESIGN_1.4.md §5); these build both from one place.

const alternates = (lang: Lang, page: NavKey): Metadata["alternates"] => ({
  canonical: pathFor(lang, page),
  languages: { ja: pathFor("ja", page), en: pathFor("en", page) },
});

export function pageMetadata(lang: Lang, page: NavKey): Metadata {
  const c = copy[lang];
  const base = { alternates: alternates(lang, page) };
  // The root layout's title template is Japanese; English pages spell out their whole title.
  const title = (t: string) => (lang === "ja" ? t : { absolute: `${t} | ${c.appName}` });
  switch (page) {
    case "top":
      return lang === "ja"
        ? { ...base }
        : {
            ...base,
            title: { absolute: `${c.appName} — a QR code reader with no ads and no subscription` },
            description: "No ads, no subscription. A QR code and barcode reader for iPhone and iPad where what you scan never leaves your device.",
          };
    case "privacy":
      return { ...base, title: title(privacy[lang].title), description: privacy[lang].description };
    case "terms":
      return { ...base, title: title(terms[lang].title), description: terms[lang].description };
    case "support":
      return { ...base, title: title(c.supportTitle), description: c.supportDescription };
  }
}

export function Page({ lang, page }: { lang: Lang; page: NavKey }) {
  return (
    <PageShell lang={lang} active={page}>
      {page === "top" ? (
        <>
          <Hero lang={lang} />
          <PromiseCards lang={lang} />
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
