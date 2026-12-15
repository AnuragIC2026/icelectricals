/**
 * SEO text and structured data for every public page, in one place.
 *
 * Pure functions with no browser or Vite APIs, so the exact same output is
 * used by:
 *   - src/seo/Seo.jsx               → updates <head> as visitors navigate
 *   - scripts/prerender-seo.mjs     → writes real HTML per page at build time
 *                                     (for Google, WhatsApp, Facebook…)
 *
 * Business details below must match the Google Business Profile exactly
 * (name, phone, service areas) — local ranking depends on them being consistent.
 */

import { CONTACT } from "../config/contact.js";

export const BUSINESS = {
  name: "IC Electricals",
  tagline: "Crompton, BLDC Fans & Electricals in Guwahati",
  // Home page h1 (CategoryOverview.jsx uses this too, so page and prerender match).
  homeHeading: "IC Electricals – Crompton, BLDC Fans & Electricals in Guwahati",
  homeIntro:
    "Your go-to destination in Guwahati for genuine Crompton and other top-brand BLDC fans, ceiling fans, water heaters, LED lights and home appliances. Supplying certified, energy-efficient solutions for homes, residential complexes, architects and commercial projects across Guwahati.",
  description:
    "IC Electricals is an online electrical and home appliance store delivering across Guwahati, selling Crompton and other leading brands — BLDC and ceiling fans, water heaters (geysers), LED lights, air coolers and kitchen appliances — for homes, businesses, architects and contractors.",
  phone: CONTACT.phoneIntl,
  email: CONTACT.email,
  areaServed: ["Guwahati"],
};

const MAX_DESC = 158;

export function absoluteUrl(siteUrl, path = "/") {
  return new URL(path.replace(/^\//, ""), siteUrl.endsWith("/") ? siteUrl : `${siteUrl}/`).toString();
}

function clip(text, max = MAX_DESC) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/[\s,.;:–-]+\S*$/, "")}…`;
}

const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(n));

export const effectivePrice = (p) =>
  p.sale_price != null && p.sale_price !== "" ? Number(p.sale_price) : Number(p.price);

// Brand from the product name, for Google's product data. Add brands here as the range grows.
const BRANDS = ["Crompton", "Havells", "Orient", "Bajaj", "Usha", "Atomberg", "Polycab", "Philips", "Syska", "V-Guard", "Wipro", "Anchor", "Racold", "AO Smith", "Symphony", "Prestige"];
function brandOf(name = "") {
  const n = name.toLowerCase();
  return BRANDS.find((b) => n.startsWith(b.toLowerCase())) || null;
}

/**
 * Search-led titles/descriptions per category, written around how people in
 * Guwahati search ("BLDC fans in Guwahati", "geyser price in Guwahati").
 * Keyed by category slug; categories not listed get a generic pattern.
 * Only affects <title>/meta — the visible page content is unchanged.
 */
const CATEGORY_SEO = {
  fans: {
    title: "Ceiling Fans, BLDC Fans & Table Fans in Guwahati",
    description: "Buy ceiling fans, energy-saving BLDC fans and table fans in Guwahati — Crompton and other top brands at the best price, with home delivery in Guwahati.",
  },
  "ceiling-fans": {
    title: "Ceiling Fans & BLDC Fans in Guwahati – Price",
    description: "Shop ceiling fans and BLDC (energy-saving) fans in Guwahati — decorative, high-speed and remote-controlled models from Crompton and more. Best prices, home delivery in Guwahati.",
  },
  "table-fans": {
    title: "Table Fans in Guwahati – Price",
    description: "Buy table fans in Guwahati from Crompton and other top brands — high-speed, silent and oscillating models at the best price.",
  },
  "water-heaters": {
    title: "Water Heaters & Geysers in Guwahati",
    description: "Buy geysers and water heaters in Guwahati — storage, instant and immersion rods from Crompton and other top brands, at the best price with home delivery in Guwahati.",
  },
  "storage-heaters": {
    title: "Storage Water Heaters (Geysers) in Guwahati",
    description: "Storage geysers in Guwahati — 10 to 25 litre water heaters from Crompton and other top brands, at the best price.",
  },
  "instant-heaters": {
    title: "Instant Water Heaters & Geysers in Guwahati",
    description: "Instant geysers for kitchens and bathrooms in Guwahati — compact, fast-heating water heaters at the best price.",
  },
  "immersion-rod": {
    title: "Immersion Rods in Guwahati – Price",
    description: "Buy immersion rod water heaters in Guwahati from Crompton and other trusted brands, at the best price.",
  },
  "smart-lights": {
    title: "LED Lights in Guwahati – Tube Lights, Ceiling Lights",
    description: "Buy LED lights in Guwahati — LED tube lights and battens, ceiling lights, spotlights and extension boards from Crompton and other top brands.",
  },
  "tube-lights": {
    title: "LED Tube Lights & Battens in Guwahati",
    description: "Energy-saving LED tube lights and batten lights in Guwahati from Crompton and more, at the best price.",
  },
  "ceiling-lights": {
    title: "LED Ceiling Lights & Panel Lights in Guwahati",
    description: "LED ceiling, panel and spot lights for homes and offices in Guwahati — Crompton and other top brands.",
  },
  "extension-board": {
    title: "Extension Boards in Guwahati – Price",
    description: "Buy extension boards and power strips in Guwahati with surge protection, from Crompton and other trusted brands.",
  },
  "air-coolers": {
    title: "Air Coolers in Guwahati – Desert, Tower & Personal",
    description: "Buy air coolers in Guwahati — desert, tower and personal coolers from Crompton and other top brands, at the best price with home delivery in Guwahati.",
  },
  coolers: {
    title: "Coolers in Guwahati – Desert, Tower & Personal",
    description: "Shop desert, tower and personal air coolers in Guwahati from Crompton and other top brands, at the best price.",
  },
  "food-preparation": {
    title: "Mixer Grinders & Blenders in Guwahati – Price",
    description: "Buy mixer grinders, juicer mixers and blenders in Guwahati from Crompton and other top brands, at the best price.",
  },
  cooking: {
    title: "Induction Cooktops & Sandwich Makers in Guwahati",
    description: "Induction cooktops, sandwich makers and grills in Guwahati from Crompton and other trusted brands, at the best price.",
  },
  brewing: {
    title: "Electric Kettles in Guwahati – Price",
    description: "Buy electric kettles in Guwahati — fast-boiling, cool-touch models from Crompton and other top brands.",
  },
  "fabric-care": {
    title: "Electric Irons in Guwahati – Dry & Steam Irons",
    description: "Buy dry irons and steam irons in Guwahati from Crompton and other trusted brands, at the best price.",
  },
  "kitchen-appliances": {
    title: "Kitchen Appliances in Guwahati – Mixers, Kettles, Induction",
    description: "Buy kitchen appliances in Guwahati — mixer grinders, electric kettles, induction cooktops and sandwich makers from Crompton and other trusted brands.",
  },
  "home-appliances": {
    title: "Home Appliances in Guwahati – Irons & Room Heaters",
    description: "Buy dry irons, steam irons and room heaters in Guwahati from Crompton and other trusted brands, at the best price.",
  },
};

// ---------------------------------------------------------------------------
// Site-wide structured data (in every page's <head>)
// ---------------------------------------------------------------------------

export function businessJsonLd(siteUrl, logoUrl) {
  return {
    "@context": "https://schema.org",
    // Online-only store: no street address; areaServed tells Google where we deliver.
    "@type": "OnlineStore",
    "@id": absoluteUrl(siteUrl, "/#business"),
    name: BUSINESS.name,
    description: BUSINESS.description,
    url: absoluteUrl(siteUrl, "/"),
    telephone: BUSINESS.phone,
    email: BUSINESS.email,
    ...(logoUrl ? { logo: logoUrl, image: logoUrl } : {}),
    areaServed: BUSINESS.areaServed.map((name) => ({ "@type": "Place", name })),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: BUSINESS.phone,
      email: BUSINESS.email,
      hoursAvailable: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "11:00",
        closes: "19:00",
      },
    },
    priceRange: "₹₹",
    currenciesAccepted: "INR",
  };
}

export function websiteJsonLd(siteUrl) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BUSINESS.name,
    url: absoluteUrl(siteUrl, "/"),
    potentialAction: {
      "@type": "SearchAction",
      target: `${absoluteUrl(siteUrl, "/search")}?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

function breadcrumbJsonLd(siteUrl, crumbs) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(siteUrl, c.path),
    })),
  };
}

// ---------------------------------------------------------------------------
// Per-page meta. Each returns { title, description, path, image?, type,
// noindex?, jsonLd: [] } — Seo.jsx and the prerender script both consume it.
// ---------------------------------------------------------------------------

export function homeMeta(siteUrl) {
  return {
    title: `Crompton & BLDC Fans, Geysers, LED Lights in Guwahati | ${BUSINESS.name}`,
    description: clip(
      "Electrical & home appliance shop in Guwahati — Crompton and top brands of BLDC fans, ceiling fans, geysers, LED lights, coolers and kitchen appliances."
    ),
    path: "/",
    type: "website",
    jsonLd: [websiteJsonLd(siteUrl)],
  };
}

export function shopMeta() {
  return {
    title: `Shop Fans, Lights & Appliances in Guwahati | ${BUSINESS.name}`,
    description: clip(
      "Browse the full IC Electricals range in Guwahati — Crompton and other top brands of BLDC fans, geysers, LED lights, coolers and appliances, with prices in ₹."
    ),
    path: "/shop",
    type: "website",
    jsonLd: [],
  };
}

export function categoryMeta(siteUrl, category) {
  const childNames = (category.children || []).map((c) => c.name);
  const custom = CATEGORY_SEO[category.slug];
  const title = `${custom?.title || `${category.name} in Guwahati – Price`} | ${BUSINESS.name}`;
  const description = clip(
    custom?.description ||
      [
        `Buy ${category.name.toLowerCase()} in Guwahati.`,
        category.description,
        childNames.length ? `Shop ${childNames.join(", ")}.` : "",
        `Top brands at the best price from ${BUSINESS.name}.`,
      ]
        .filter(Boolean)
        .join(" ")
  );
  const crumbs = [
    { name: "Home", path: "/" },
    ...(category.ancestors || []).map((a) => ({ name: a.name, path: `/category/${a.slug}` })),
    { name: category.name, path: `/category/${category.slug}` },
  ];
  return {
    title,
    description,
    path: `/category/${category.slug}`,
    image: category.banner_url || category.image_url || null,
    type: "website",
    jsonLd: [breadcrumbJsonLd(siteUrl, crumbs)],
  };
}

export function productMeta(siteUrl, product) {
  const price = effectivePrice(product);
  const mrp = Number(product.price);
  const save = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const specs = Object.entries(product.specs || {})
    .slice(0, 3)
    .map(([k, v]) => `${k}: ${v}`)
    .join(", ");
  const brand = brandOf(product.name);
  const images = (product.images || []).filter(Boolean);
  if (!images.length && product.image) images.push(product.image);
  const path = `/product/${product.slug}`;

  const description = clip(
    product.description ||
      [
        `Buy ${product.name} in Guwahati at ${inr(price)}${save ? ` (MRP ${inr(mrp)}, save ${save}%)` : ""}.`,
        specs ? `${specs}.` : "",
        `${product.stock > 0 ? "In stock" : "Currently out of stock"} at ${BUSINESS.name} — home delivery in Guwahati.`,
      ]
        .filter(Boolean)
        .join(" ")
  );

  const crumbs = [{ name: "Home", path: "/" }];
  if (product.category_slug) crumbs.push({ name: product.category_name, path: `/category/${product.category_slug}` });
  if (product.subcategory_slug) crumbs.push({ name: product.subcategory_name, path: `/category/${product.subcategory_slug}` });
  crumbs.push({ name: product.name, path });

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description,
    url: absoluteUrl(siteUrl, path),
    category: [product.category_name, product.subcategory_name].filter(Boolean).join(" > "),
    ...(product.sku ? { sku: product.sku } : {}),
    ...(images.length ? { image: images.map((src) => absoluteUrl(siteUrl, src)) } : {}),
    ...(brand ? { brand: { "@type": "Brand", name: brand } } : {}),
    offers: {
      "@type": "Offer",
      url: absoluteUrl(siteUrl, path),
      priceCurrency: "INR",
      price: price.toFixed(2),
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": absoluteUrl(siteUrl, "/#business") },
    },
  };
  if (Number(product.review_count) > 0 && Number(product.rating) > 0) {
    productLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(product.rating).toFixed(1),
      reviewCount: Number(product.review_count),
    };
  }

  return {
    title: `${product.name} Price in Guwahati | ${BUSINESS.name}`,
    description,
    path,
    image: images[0] || null,
    type: "product",
    price,
    jsonLd: [productLd, breadcrumbJsonLd(siteUrl, crumbs)],
    crumbs,
  };
}

/** Policy pages (Privacy, Terms, Delivery & Returns): indexable, plain titles. */
export function policyMeta(title, path, description) {
  return { title: `${title} | ${BUSINESS.name}`, description: clip(description), path, type: "website", jsonLd: [] };
}

export const POLICY_PATHS = ["/shipping-policy", "/privacy-policy", "/terms"];

/** About / Contact / FAQ: indexable info pages. */
export function infoMeta(title, path, description) {
  return { title: `${title} | ${BUSINESS.name} Guwahati`, description: clip(description), path, type: "website", jsonLd: [] };
}

/** FAQ page with FAQPage structured data (can show as expandable answers in Google). */
export function faqMeta(groups) {
  const items = groups.flatMap((g) => g.items);
  return {
    ...infoMeta(
      "FAQ — Delivery, Returns & Warranty",
      "/faq",
      "Answers about delivery in Guwahati, payment, GST invoices, returns, warranty, BLDC fans and IC Points at IC Electricals."
    ),
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
      },
    ],
  };
}

export const INFO_PATHS = ["/about", "/contact", "/faq"];

/** Pages that must not appear in Google: cart, checkout, account, search… */
export function privateMeta(title, path) {
  return { title: `${title} | ${BUSINESS.name}`, description: "", path, type: "website", noindex: true, jsonLd: [] };
}

export const STATIC_PAGES = [
  { path: "/about", title: "About Us" },
  { path: "/contact", title: "Contact Us" },
  { path: "/faq", title: "FAQ" },
  { path: "/shipping-policy", title: "Shipping & Delivery Policy" },
  { path: "/return-policy", title: "Return & Refund Policy" },
  { path: "/privacy-policy", title: "Privacy Policy" },
  { path: "/terms", title: "Terms & Conditions" },
];

/** Paths kept out of crawlers (robots.txt) — mirrors the noindex pages. */
export const DISALLOWED_PATHS = [
  "/cart",
  "/checkout",
  "/wishlist",
  "/account",
  "/order-success",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/search",
];
