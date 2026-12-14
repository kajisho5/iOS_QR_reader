import Link from "next/link";
import { copy, pathFor, site, type NavKey } from "@/content/site";
import type { Lang } from "@/content/types";

const pages: NavKey[] = ["top", "privacy", "terms", "support"];

export function SiteFooter({ lang, active }: { lang: Lang; active: NavKey }) {
  const c = copy[lang];
  return (
    <footer className="mt-12 bg-footer">
      <div className="mx-auto max-w-[1072px] px-4 py-8 md:py-10">
        <nav aria-label={c.footerLabel}>
          <ul className="flex flex-col gap-1 text-sm md:flex-row md:gap-8">
            {pages.map((key) => (
              <li key={key}>
                <Link href={pathFor(lang, key)} className="inline-block py-0.5 hover:text-brand">
                  {c.nav[key]}
                </Link>
              </li>
            ))}
            <li>
              <Link href={pathFor(c.otherLanguage.lang, active)} hrefLang={c.otherLanguage.lang} lang={c.otherLanguage.lang} className="inline-block py-0.5 hover:text-brand">
                {c.otherLanguage.label}
              </Link>
            </li>
          </ul>
        </nav>
        <p className="mt-6 text-xs text-sub md:mt-4">
          © {site.year} {site.provider}
        </p>
      </div>
    </footer>
  );
}
