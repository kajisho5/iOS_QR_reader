import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { RootDocument, rootMetadata, rootViewport } from "@/components/RootDocument";
import { copy } from "@/content/site";

export const metadata: Metadata = {
  ...rootMetadata("ja"),
  title: `${copy.ja.notFound.title} | ${copy.ja.appName}`,
  robots: { index: false },
};
export const viewport = rootViewport;

export default function NotFound() {
  const ja = copy.ja.notFound;
  const en = copy.en.notFound;
  return (
    <RootDocument lang="ja">
      <PageShell active="top">
        <div className="mx-auto max-w-[712px] px-4 pt-16 text-center">
          <h1 className="text-[26px] font-extrabold">{ja.title}</h1>
          <p className="mt-3 text-sub">{ja.body}</p>
          <p lang="en" className="mt-1 text-sub">
            {en.title}. {en.body}
          </p>
          <Link href="/" className="mt-8 inline-block rounded-xl bg-brand px-6 py-3 font-bold text-white dark:text-[#0e1211]">
            {ja.back}
          </Link>
        </div>
      </PageShell>
    </RootDocument>
  );
}
