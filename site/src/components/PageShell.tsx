import { copy, type NavKey } from "@/content/site";
import type { Lang } from "@/content/types";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export function PageShell({ lang = "ja", active, children }: { lang?: Lang; active: NavKey; children: React.ReactNode }) {
  return (
    <div lang={lang}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-20 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">
        {copy[lang].skip}
      </a>
      <SiteHeader lang={lang} active={active} />
      <main id="main">{children}</main>
      <SiteFooter lang={lang} active={active} />
    </div>
  );
}
