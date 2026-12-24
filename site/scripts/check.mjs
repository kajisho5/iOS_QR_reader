// Checks the built pages in out/ (runs at the end of `npm run build`): language, search and sharing tags, sitemap, and dead links.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.argv[2] ?? "out";
const origin = "https://seijitsuqr.seventh-well.com";
const read = (file) => (existsSync(join(root, file)) ? readFileSync(join(root, file), "utf8") : "");
const problems = [];
const expect = (ok, where, message) => ok || problems.push(`${where}: ${message}`);
const attr = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`, "i").exec(tag)?.[1];
const tags = (html, name) => html.match(new RegExp(`<${name}\\s[^>]*>`, "g")) ?? [];
const served = (path) => existsSync(join(root, path.endsWith("/") ? `${path}index.html` : path));

const pages = readdirSync(root, { recursive: true })
  .filter((f) => f.endsWith("index.html") && !/^(404|_not-found)\b/.test(f))
  .map((f) => `/${f.replace(/index\.html$/, "")}`);

for (const page of pages) {
  const html = read(`${page}index.html`);
  const lang = page.startsWith("/en/") ? "en" : "ja";
  const ja = page.replace(/^\/en\//, "/");
  const link = (test) => tags(html, "link").find(test);
  const meta = (key) => tags(html, "meta").find((t) => attr(t, "name") === key || attr(t, "property") === key);

  expect(attr(tags(html, "html")[0] ?? "", "lang") === lang, page, `<html lang> is not "${lang}"`);
  expect(attr(link((t) => attr(t, "rel") === "canonical") ?? "", "href") === origin + page, page, "canonical is wrong");
  for (const [code, path] of [["ja", ja], ["en", `/en${ja}`], ["x-default", `/en${ja}`]]) {
    expect(attr(link((t) => attr(t, "hreflang") === code) ?? "", "href") === origin + path, page, `hreflang ${code} is wrong`);
  }
  expect(link((t) => attr(t, "rel") === "icon"), page, "no tab icon");
  for (const key of ["description", "apple-itunes-app", "og:title", "og:description", "og:url", "twitter:card"]) {
    expect(attr(meta(key) ?? "", "content"), page, `no ${key}`);
  }
  const image = attr(meta("og:image") ?? "", "content") ?? "";
  expect(image.startsWith(origin) && served(image.slice(origin.length)), page, `og:image is missing: ${image}`);

  for (const tag of [...tags(html, "a"), ...tags(html, "img"), ...tags(html, "link")]) {
    const url = (attr(tag, "href") ?? attr(tag, "src") ?? "").replace(/[?#].*$/, "");
    if (url.startsWith("/")) expect(served(url), page, `dead link: ${url}`);
  }
  if (ja === "/") {
    const data = /<script type="application\/ld\+json">(.*?)<\/script>/s.exec(html)?.[1];
    const app = data ? JSON.parse(data) : {};
    expect(app["@type"] === "SoftwareApplication" && app.url === origin + page, page, "app data is missing or wrong");
    for (const url of [app.image, ...(app.screenshot ?? [])]) expect(url && served(url.slice(origin.length)), page, `app data points at a missing file: ${url}`);
  }
}

const listed = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
expect(JSON.stringify(listed) === JSON.stringify(pages.map((p) => origin + p).sort()), "sitemap.xml", "does not list exactly the built pages");
expect(read("robots.txt").includes(`Sitemap: ${origin}/sitemap.xml`), "robots.txt", "does not name the sitemap");
const missing = read("404.html");
expect(/<meta name="robots" content="noindex/.test(missing), "404.html", "is not noindex");
expect(/<title>(.*?)<\/title>/.exec(missing)?.[1] !== /<title>(.*?)<\/title>/.exec(read("index.html"))?.[1], "404.html", "has the top page's title");

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Checked ${pages.length} pages: no problems.`);
