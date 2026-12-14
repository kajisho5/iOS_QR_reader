import { copy, site } from "@/content/site";
import type { Lang } from "@/content/types";

export function Hero({ lang }: { lang: Lang }) {
  const c = copy[lang];
  const badge = "rounded-xl border border-white/50 bg-white/15 px-6 py-3 text-[15px] font-bold text-white md:text-base";
  return (
    <section className="hero text-white">
      <div className="mx-auto flex max-w-[1072px] flex-col items-center px-4 py-10 text-center md:flex-row md:items-center md:justify-between md:py-[88px] md:text-left">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/app-icon.png" alt="" width={260} height={260} className="size-[104px] md:order-2 md:size-[260px]" />
        <div className="mt-5 md:mt-0">
          <h1 className="text-[28px] font-extrabold leading-tight md:text-5xl">{c.appName}</h1>
          <p className="mt-4 text-base font-semibold leading-[1.75] md:mt-6 md:text-[22px] md:leading-[1.65]">
            {c.tagline[0]}
            <br />
            {c.tagline[1]}
          </p>
          <p className="mt-3 hidden text-white/85 md:block">
            {lang === "ja" ? `${c.heroNote}（${c.minimumOS}）` : `${c.heroNote} (${c.minimumOS})`}
          </p>
          <div className="mt-8">
            <a href={site.appStoreURL} className={`inline-block ${badge} hover:bg-white/25`}>
              {c.download}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
