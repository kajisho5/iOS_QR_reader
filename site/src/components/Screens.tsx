import { screens, screensTitle, screenURL } from "@/content/screens";
import type { Lang } from "@/content/types";

/** App screens: swiped sideways on a phone, side by side on a wider screen. */
export function Screens({ lang }: { lang: Lang }) {
  const items = screens[lang];
  return (
    <section aria-labelledby="screens" className="mt-12 md:mt-[72px]">
      <h2 id="screens" className="mx-auto max-w-[1072px] px-4 text-[22px] font-extrabold md:text-center md:text-3xl">
        {screensTitle[lang]}
      </h2>
      <ul
        className={`mt-5 flex snap-x snap-mandatory scroll-pl-4 gap-[18px] overflow-x-auto px-4 pb-1.5 md:mx-auto md:pb-0 md:mt-9 md:grid md:gap-7 md:overflow-visible ${
          items.length === 4 ? "md:max-w-[1072px] md:grid-cols-4" : "md:max-w-[805px] md:grid-cols-3"
        }`}
      >
        {items.map((s) => (
          <li key={s.file} className="w-[min(58vw,232px)] shrink-0 snap-start md:w-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={screenURL(lang, s.file)}
              alt={s.alt}
              width={660}
              height={1434}
              loading="lazy"
              decoding="async"
              className="h-auto w-full rounded-[30px] border-[6px] border-[#12201c]"
            />
            <p className="mx-0.5 mt-3.5 text-[15px] font-bold leading-[1.55] text-balance md:text-center md:text-base md:leading-[1.55]">
              {s.caption.map((part) => (
                <span key={part} className={lang === "ja" ? "inline-block" : undefined}>
                  {part}
                </span>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
