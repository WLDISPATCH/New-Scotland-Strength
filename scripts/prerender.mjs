// Writes one HTML file per route into dist/ (dist/about/index.html, ...) with that page's
// own title, description, canonical, social tags, and fully rendered page content, so
// crawlers that don't run JavaScript (e.g. ChatGPT's and Perplexity's) still see each page.
// Run after `vite build` and `vite build --ssr src/entry-server.tsx --outDir dist-ssr`.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ssrDir = join(root, "dist-ssr");
const { render } = await import(pathToFileURL(join(ssrDir, "entry-server.js")).href);
const siteUrl = "https://newscotlandstrength.ca";
const pages = JSON.parse(readFileSync(join(root, "src/content/pageMeta.json"), "utf8"));
const template = readFileSync(join(dist, "index.html"), "utf8");

const escape = (value) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function replaceOnce(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`prerender: could not find ${label} in dist/index.html`);
  return html.replace(pattern, replacement);
}

const metaContent = (attr, name) => new RegExp(`(<meta\\s+${attr}="${name}"\\s+content=")[^"]*(")`);

function buildPage(path, { title, description }, { notFound = false } = {}) {
  const url = `${siteUrl}${path}`;
  const t = escape(title);
  const d = escape(description);
  let html = template;
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${t}</title>`, "<title>");
  html = replaceOnce(html, metaContent("name", "description"), `$1${d}$2`, "meta description");
  html = replaceOnce(html, metaContent("property", "og:title"), `$1${t}$2`, "og:title");
  html = replaceOnce(html, metaContent("property", "og:description"), `$1${d}$2`, "og:description");
  html = replaceOnce(html, metaContent("name", "twitter:title"), `$1${t}$2`, "twitter:title");
  html = replaceOnce(html, metaContent("name", "twitter:description"), `$1${d}$2`, "twitter:description");
  if (notFound) {
    // Served with a 404 status for any unknown URL: keep it out of the index, and give it
    // no canonical or og:url, since it has no address of its own.
    html = replaceOnce(html, metaContent("name", "robots"), "$1noindex, follow$2", "meta robots");
    html = replaceOnce(html, /\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, "", "canonical");
    html = replaceOnce(html, /\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/, "", "og:url");
  } else {
    html = replaceOnce(html, /(<link\s+rel="canonical"\s+href=")[^"]*(")/, `$1${url}$2`, "canonical");
    html = replaceOnce(html, metaContent("property", "og:url"), `$1${url}$2`, "og:url");
  }
  const body = render(path);
  return replaceOnce(html, /<div id="root"><\/div>/, () => `<div id="root">${body}</div>`, "root element");
}

for (const [path, meta] of Object.entries(pages)) {
  const outDir = path === "/" ? dist : join(dist, path);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "index.html"), buildPage(path, meta));
  console.log(`prerendered ${path}`);
}

// Any path no route matches renders the 404 page; Cloudflare serves dist/404.html with a
// 404 status for unknown URLs (notFoundHandling: "404-page" in cloudflare.config.ts).
writeFileSync(
  join(dist, "404.html"),
  buildPage(
    "/404/",
    {
      title: "Page not found | New Scotland Strength",
      description: "This page doesn't exist. Find personal training services, FAQs, results and booking at New Scotland Strength in Halifax, NS.",
    },
    { notFound: true },
  ),
);
console.log("prerendered 404.html");

// The sitemap is generated from the same page list, so new pages are never left out. It has
// no lastmod: Google ignores lastmod unless it is consistently accurate, and a build date is not.
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...Object.keys(pages).map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`),
  "</urlset>",
  "",
].join("\n");
writeFileSync(join(dist, "sitemap.xml"), sitemap);
console.log("wrote sitemap.xml");

rmSync(ssrDir, { recursive: true, force: true });
