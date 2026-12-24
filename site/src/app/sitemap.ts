import type { MetadataRoute } from "next";
import { pathFor, site, type NavKey } from "@/content/site";
import type { Lang } from "@/content/types";

export const dynamic = "force-static";

const langs: Lang[] = ["ja", "en"];
const pages: NavKey[] = ["top", "support", "privacy", "terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.flatMap((page) => langs.map((lang) => ({ url: site.url + pathFor(lang, page) })));
}
