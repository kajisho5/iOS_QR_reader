import { faq } from "@/content/faq";
import { copy, site } from "@/content/site";
import type { Lang } from "@/content/types";
import { Blocks } from "./Blocks";
import { Icon } from "./Icon";

export function ContactCard({ lang }: { lang: Lang }) {
  const c = copy[lang];
  return (
    <section aria-labelledby="contact" className="mt-6 rounded-2xl border border-line bg-surface p-5 md:p-7">
      <div className="flex items-center gap-4">
        <span className="flex size-10 items-center justify-center rounded-full bg-brand-soft text-brand">
          <Icon name="mail" />
        </span>
        <h2 id="contact" className="text-[17px] font-bold">
          {c.contactTitle}
        </h2>
      </div>
      {site.contactEmail ? (
        <a href={`mailto:${site.contactEmail}`} className="mt-4 inline-block text-[15px] font-semibold text-brand underline underline-offset-4">
          {site.contactEmail}
        </a>
      ) : null}
      <p className="mt-2 text-[13px] leading-[1.7] text-sub">{c.contactNote}</p>
    </section>
  );
}

export function FaqList({ lang }: { lang: Lang }) {
  return (
    <section aria-labelledby="faq" className="mt-11">
      <h2 id="faq" className="text-[22px] font-extrabold">
        {copy[lang].faqTitle}
      </h2>
      <div className="mt-5 space-y-2.5">
        {faq[lang].map((item, i) => (
          <details key={item.id} id={item.id} open={i === 0} className="group rounded-[14px] border border-line bg-surface">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold">
              {item.question}
              <Icon name="chevron" className="shrink-0 text-sub transition-transform group-open:rotate-180" />
            </summary>
            <div className="mx-5 border-t border-line py-4 text-[15px] leading-[1.75]">
              <Blocks blocks={item.answer} lang={lang} tone="sub" />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

export function SupportPage({ lang }: { lang: Lang }) {
  return (
    <div className="mx-auto max-w-[712px] px-4 pt-10 md:pt-16">
      <h1 className="text-[26px] font-extrabold leading-snug md:text-[34px]">{copy[lang].supportTitle}</h1>
      <ContactCard lang={lang} />
      <FaqList lang={lang} />
    </div>
  );
}
