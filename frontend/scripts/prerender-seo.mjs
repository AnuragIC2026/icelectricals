#!/usr/bin/env node
/**
 * Build-time SEO for the store (runs after `vite build`).
 *
 * The store is a single-page app: without this, every URL is served the same
 * empty index.html, so WhatsApp/Facebook previews and non-JS crawlers see one
 * generic title for the whole site. This script writes a real HTML file per
 * public page with that page's own <title>, description, canonical, Open
 * Graph tags, JSON-LD and readable content (heading, price, description,
 * links). React then takes over in the browser as usual.
 *
 * Writes into the build folder:
 *   index.html                  home page (prerendered)
 *   app.html                    untouched app shell — fallback for other routes
 *   shop.html, category/<slug>.html, product/<slug>.html
 *   sitemap.xml, robots.txt
 *
 * Data comes from the live API (VITE_API_URL in .env.production), so re-run
 * the build after adding or editing products — or the pages/sitemap go stale.
 * If the API can't be reached it still writes app.html, robots.txt and a
 * minimal sitemap and exits successfully, so a deploy never breaks.
 *
 * Options:
 *   --out <dir>        build folder (default: dist)
 *   --env <file>       env file to read VITE_API_URL / VITE_STORE_URL from (default: .env.production)
 *   --api <url>        API base URL, overrides the env file
 *   --site <url>       public store URL, overrides the env file
 *   --snapshot <file>  read data from a demo snapshot instead of the API
 *   --noindex          mark every page noindex (demo/staging builds)
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BUSINESS,
  absoluteUrl,
  businessJsonLd,
  homeMeta,
  shopMeta,
  categoryMeta,
  productMeta,
  effectivePrice,
  DISALLOWED_PATHS,
  POLICY_PATHS,
  INFO_PATHS,
} from "../src/seo/meta.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// ---------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const flag = (name) => args.includes(`--${name}`);

function readEnv(file) {
  const path = resolve(ROOT, file);
  if (!existsSync(path)) return {};
  return Object.fromEntries(
    readFileSync(path, "utf8")
      .split(/\r?\n/)
      .map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/))
      .filter(Boolean)
      .map(([, k, v]) => [k, v.replace(/^["']|["']$/g, "")])
  );
}

const env = { ...readEnv(".env"), ...readEnv(opt("env") || ".env.production") };
const OUT = resolve(ROOT, opt("out") || "dist");
const API = (opt("api") || env.VITE_API_URL || "").replace(/\/$/, "");
const SITE = (() => {
  const s = opt("site") || env.VITE_STORE_URL || "";
  return s ? (s.endsWith("/") ? s : `${s}/`) : "";
})();
const SNAPSHOT = opt("snapshot");
const NOINDEX = flag("noindex");

const log = (...m) => console.log("[seo]", ...m);

if (!existsSync(join(OUT, "index.html"))) {
  console.error(`[seo] ${OUT}/index.html not found — run vite build first.`);
  process.exit(1);
}
if (!SITE) {
  log("VITE_STORE_URL not set — skipping prerender (set it in .env.production for SEO pages + sitemap).");
  process.exit(0);
}

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------
async function loadFromApi() {
  if (!API) throw new Error("VITE_API_URL not set");
  const get = async (path) => {
    const res = await fetch(`${API}${path}`, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`GET ${path} → ${res.status}`);
    return res.json();
  };
  const flat = (await get("/categories?flat=true")).data.filter((c) => c.is_active !== 0);
  const categories = [];
  for (const c of flat) categories.push((await get(`/categories/${c.slug}`)).data);
  const list = [];
  for (let page = 1; ; page++) {
    const res = await get(`/products?limit=100&page=${page}`);
    list.push(...res.data);
    if (!res.meta || page >= res.meta.totalPages) break;
  }
  const products = [];
  for (const p of list) products.push((await get(`/products/${p.slug}`)).data);
  return { categories, products };
}

function loadFromSnapshot(file) {
  const r = JSON.parse(readFileSync(resolve(ROOT, file), "utf8")).responses;
  const categories = Object.entries(r)
    .filter(([k]) => /^public GET \/categories\/[^/?]+$/.test(k))
    .map(([, v]) => v.data);
  const published = new Set(r["admin GET /products?all"].data.filter((p) => p.is_published).map((p) => p.slug));
  const products = Object.entries(r)
    .filter(([k]) => /^public GET \/products\/[^/]+$/.test(k))
    .map(([, v]) => v.data)
    .filter((p) => published.has(p.slug));
  return { categories, products };
}

// ---------------------------------------------------------------------------
// HTML helpers
// ---------------------------------------------------------------------------
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(n));
// Links inside the static content must include the build's base path (e.g. /icelectricals/ on GitHub Pages).
const BASE_PATH = new URL(SITE).pathname.replace(/\/$/, "");
const href = (path) => esc(`${BASE_PATH}${path}`);

// app.html holds the untouched shell from the first run, so running this
// script twice on the same build never processes an already-processed page.
const SHELL_FILE = existsSync(join(OUT, "app.html")) ? "app.html" : "index.html";
const template = readFileSync(join(OUT, SHELL_FILE), "utf8");
// Strip the template's generic SEO tags; each page gets its own full set.
const shell = template
  .replace(/\s*<meta name="description"[^>]*>/, "")
  .replace(/\s*<meta property="og:[^>]*>/g, "")
  .replace(/\s*<meta name="twitter:[^>]*>/g, "")
  .replace(/\s*<meta name="robots"[^>]*>/g, "");

function headTags(meta) {
  const url = absoluteUrl(SITE, meta.path);
  const image = absoluteUrl(SITE, meta.image || "og-image.jpg");
  const noindex = NOINDEX || meta.noindex;
  const tags = [
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large"}" />`,
    noindex ? "" : `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:site_name" content="${esc(BUSINESS.name)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:type" content="${meta.type === "product" ? "product" : "website"}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    meta.price != null ? `<meta property="product:price:amount" content="${meta.price}" />` : "",
    meta.price != null ? `<meta property="product:price:currency" content="INR" />` : "",
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
  ];
  if (!noindex) {
    for (const ld of [businessJsonLd(SITE, absoluteUrl(SITE, "logo.png")), ...(meta.jsonLd || [])]) {
      // "<" escaped so product text can never close the script tag.
      tags.push(`<script type="application/ld+json" data-seo="jsonld">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`);
    }
  }
  return tags.filter(Boolean).join("\n    ");
}

function page(meta, bodyHtml) {
  return shell
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>\n    ${headTags(meta)}`)
    .replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
}

function write(path, html) {
  const file = resolve(path === "/" ? join(OUT, "index.html") : join(OUT, `${path.replace(/^\//, "")}.html`));
  // Never write outside the output folder, whatever a product/category slug contains.
  if (!file.startsWith(resolve(OUT) + sep)) {
    console.warn(`[seo] skipped unsafe page path: ${JSON.stringify(path)}`);
    return;
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

// Readable fallback content (replaced by the React app once it loads).
const wrap = (inner) => `<main class="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8">${inner}</main>`;
const crumbsHtml = (crumbs) =>
  `<nav aria-label="Breadcrumb" class="mb-4 text-sm text-neutral-500">${crumbs
    .map((c, i) => (i < crumbs.length - 1 ? `<a href="${href(c.path)}">${esc(c.name)}</a> › ` : `<span>${esc(c.name)}</span>`))
    .join("")}</nav>`;
const productLinks = (products) =>
  `<ul>${products
    .map((p) => `<li><a href="${href(`/product/${p.slug}`)}">${esc(p.name)}</a> — ${inr(effectivePrice(p))}</li>`)
    .join("")}</ul>`;

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------
if (SHELL_FILE === "index.html") writeFileSync(join(OUT, "app.html"), template); // SPA fallback (see .htaccess)

let data = { categories: [], products: [] };
try {
  data = SNAPSHOT ? loadFromSnapshot(SNAPSHOT) : await loadFromApi();
  log(`loaded ${data.categories.length} categories, ${data.products.length} products from ${SNAPSHOT ? "snapshot" : API}`);
} catch (err) {
  log(`couldn't load catalogue (${err.message}) — writing home, shop, sitemap and robots.txt only.`);
}

const { categories, products } = data;
const topCategories = categories.filter((c) => !c.parent_id);
const sitemap = [];
const today = new Date().toISOString().slice(0, 10);
const addUrl = (path, lastmod, priority) =>
  sitemap.push({ loc: absoluteUrl(SITE, path), lastmod: (lastmod || today).slice(0, 10), priority });

// Home
{
  const meta = homeMeta(SITE);
  write(
    "/",
    page(
      meta,
      wrap(
        `<h1 class="text-3xl font-bold">${esc(BUSINESS.homeHeading)}</h1>
<p class="mt-3">${esc(BUSINESS.homeIntro)}</p>
<h2 class="mt-8 text-xl font-semibold">Shop by category</h2>
<ul>${topCategories.map((c) => `<li><a href="${href(`/category/${c.slug}`)}">${esc(c.name)}</a></li>`).join("")}</ul>
<p class="mt-8">Online store — home delivery across Guwahati · <a href="tel:${esc(BUSINESS.phone.replace(/-/g, ""))}">${esc(BUSINESS.phone)}</a></p>`
      )
    )
  );
  addUrl("/", today, "1.0");
}

// Shop
{
  const meta = shopMeta(SITE);
  write("/shop", page(meta, wrap(`<h1 class="text-3xl font-bold">All Products</h1>${productLinks(products)}`)));
  addUrl("/shop", today, "0.8");
}

// Categories
for (const c of categories) {
  const meta = categoryMeta(SITE, c);
  const slugs = new Set([c.slug, ...(c.children || []).map((x) => x.slug)]);
  const inCat = products.filter((p) => slugs.has(p.category_slug) || slugs.has(p.subcategory_slug));
  const crumbs = [{ name: "Home", path: "/" }, ...(c.ancestors || []).map((a) => ({ name: a.name, path: `/category/${a.slug}` })), { name: c.name, path: `/category/${c.slug}` }];
  write(
    meta.path,
    page(
      meta,
      wrap(
        `${crumbsHtml(crumbs)}<h1 class="text-3xl font-bold">${esc(c.name)}</h1>
${c.description ? `<p class="mt-3">${esc(c.description)}</p>` : ""}
${(c.children || []).length ? `<ul class="mt-4">${c.children.map((x) => `<li><a href="${href(`/category/${x.slug}`)}">${esc(x.name)}</a></li>`).join("")}</ul>` : ""}
${productLinks(inCat)}`
      )
    )
  );
  addUrl(meta.path, c.updated_at, c.parent_id ? "0.6" : "0.7");
}

// Products
for (const p of products) {
  const meta = productMeta(SITE, p);
  const specs = Object.entries(p.specs || {});
  write(
    meta.path,
    page(
      meta,
      wrap(
        `${crumbsHtml(meta.crumbs)}<h1 class="text-3xl font-bold">${esc(p.name)}</h1>
<p class="mt-3 text-2xl font-bold">${inr(effectivePrice(p))}${Number(p.price) > effectivePrice(p) ? ` <s class="text-base font-normal">${inr(p.price)}</s>` : ""}</p>
<p>${p.stock > 0 ? "In stock" : "Out of stock"} · Home delivery in Guwahati from ${esc(BUSINESS.name)}</p>
${p.description ? `<p class="mt-4">${esc(p.description)}</p>` : `<p class="mt-4">${esc(meta.description)}</p>`}
${specs.length ? `<h2 class="mt-6 text-xl font-semibold">Specifications</h2><table>${specs.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table>` : ""}
${(p.related || []).length ? `<h2 class="mt-6 text-xl font-semibold">Related products</h2>${productLinks(p.related)}` : ""}`
      )
    )
  );
  addUrl(meta.path, p.updated_at, "0.9");
}

// Policy pages: no prerendered HTML (served by the app), but listed for crawlers.
for (const path of INFO_PATHS) addUrl(path, today, "0.5");
for (const path of POLICY_PATHS) addUrl(path, today, "0.3");

// sitemap.xml + robots.txt
writeFileSync(
  join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority></url>`).join("\n")}
</urlset>
`
);
writeFileSync(
  join(OUT, "robots.txt"),
  NOINDEX
    ? "User-agent: *\nDisallow: /\n"
    : `User-agent: *\nAllow: /\n${DISALLOWED_PATHS.map((p) => `Disallow: ${p}`).join("\n")}\n\nSitemap: ${absoluteUrl(SITE, "sitemap.xml")}\n`
);

log(`wrote ${sitemap.length} pages + sitemap.xml + robots.txt into ${OUT}${NOINDEX ? " (noindex)" : ""}`);
