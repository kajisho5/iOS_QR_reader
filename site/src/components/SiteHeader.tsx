import Link from "next/link";
import { copy, pathFor, type NavKey } from "@/content/site";
import type { Lang } from "@/content/types";

const pages: NavKey[] = ["top", "privacy", "terms", "support"];

export function SiteHeader({ lang, active }: { lang: Lang; active: NavKey }) {
  const c = copy[lang];
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1072px] items-center justify-between gap-4 px-4 md:h-16">
        <Link href={pathFor(lang, "top")} className="flex min-w-0 items-center gap-2.5 font-bold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/app-icon.png" alt="" width={32} height={32} className="size-7 md:size-8" />
          <span className="truncate text-base md:text-lg">{c.appName}</span>
        </Link>
        <nav aria-label={c.navLabel} className="flex items-center gap-4 md:gap-8">
          <ul className="hidden items-center gap-8 md:flex">
            {pages.map((key) => (
              <li key={key}>
                <Link
                  href={pathFor(lang, key)}
                  aria-current={key === active ? "page" : undefined}
                  className={`relative block py-5 text-[15px] ${
                    key === active
                      ? "font-bold text-brand after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-brand"
                      : "font-medium hover:text-brand"
                  }`}
                >
                  {c.nav[key]}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={pathFor(lang, "support")}
            aria-current={active === "support" ? "page" : undefined}
            className={`shrink-0 text-sm text-brand md:hidden ${active === "support" ? "font-bold" : "font-medium"}`}
          >
            {c.nav.support}
          </Link>
          <Link
            href={pathFor(c.otherLanguage.lang, active)}
            hrefLang={c.otherLanguage.lang}
            lang={c.otherLanguage.lang}
            className="shrink-0 rounded-lg border border-line px-2.5 py-1 text-sm font-medium hover:text-brand"
          >
            {c.otherLanguage.label}
          </Link>
        </nav>
      </div>
    </header>
  );
}
