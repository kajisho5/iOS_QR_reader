import { RootDocument, rootMetadata, rootViewport } from "@/components/RootDocument";

export const metadata = rootMetadata("ja");
export const viewport = rootViewport;

export default function JapaneseLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument lang="ja">{children}</RootDocument>;
}
