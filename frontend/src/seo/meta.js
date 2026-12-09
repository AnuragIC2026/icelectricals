/**
 * SEO text and structured data for every public page, in one place.
 *
 * Pure functions with no browser or Vite APIs, so the exact same output is
 * used by:
 *   - src/seo/Seo.jsx               → updates <head> as visitors navigate
 *   - scripts/prerender-seo.mjs     → writes real HTML per page at build time
 *                                     (for Google, WhatsApp, Facebook…)
 *
 * Business details below must match Google Business Profile exactly (name,
 * address, phone) — local ranking depends on them being consistent.
 */

export const BUSINESS = {
  name: "IC Electricals",
  tagline: "Authorised Crompton Distributor in Guwahati",
  description:
    "IC Electricals is an authorised distributor of Crompton fans, water heaters, lights, kitchen and home appliances in Guwahati, Assam — for homes, businesses, architects and contractors.",
  phone: "+91-99571-71355",
  email: "anuragtraders2013@gmail.com",
  address: {
    streetAddress: "House no. 2, Panchoboro Path, near Nightangle Hospital, Krishnanagar",
    addressLocality: "Guwahati",
    addressRegion: "Assam",
    postalCode: "781005",
    addressCountry: "IN",
  },
  areaServed: ["Guwahati", "Assam", "North-East India"],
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

function brandOf(name = "") {
  return /^crompton\b/i.test(name) ? "Crompton" : null;
}

// ---------------------------------------------------------------------------
// Site-wide structured data (in every page's <head>)
// ---------------------------------------------------------------------------

export function businessJsonLd(siteUrl, logoUrl) {
  return {
    "@context": "https://schema.org",
    "@type": "ElectronicsStore",
    "@id": absoluteUrl(siteUrl, "/#business"),
    name: BUSINESS.name,
    description: BUSINESS.description,
    url: absoluteUrl(siteUrl, "/"),
    telephone: BUSINESS.phone,
    email: BUSINESS.email,
    ...(logoUrl ? { logo: logoUrl, image: logoUrl } : {}),
    address: { "@type": "PostalAddress", ...BUSINESS.address },
    areaServed: BUSINESS.areaServed.map((name) => ({ "@type": "Place", name })),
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
    title: `${BUSINESS.name} | ${BUSINESS.tagline}`,
    description: clip(
      "Buy genuine Crompton ceiling fans, water heaters & geysers, LED lights, air coolers and kitchen appliances from IC Electricals, Guwahati. Authorised distributor with delivery across Assam."
    ),
    path: "/",
    type: "website",
    jsonLd: [websiteJsonLd(siteUrl)],
  };
}

export function shopMeta() {
  return {
    title: `Shop All Crompton Products in Guwahati | ${BUSINESS.name}`,
    description: clip(
      "Browse the full IC Electricals catalogue — Crompton fans, water heaters, lights, coolers and appliances — with prices in ₹ and delivery across Assam."
    ),
    path: "/shop",
    type: "website",
    jsonLd: [],
  };
}

export function categoryMeta(siteUrl, category) {
  const childNames = (category.children || []).map((c) => c.name);
  const parent = (category.ancestors || []).at(-1);
  const title = parent
    ? `${category.name} – ${parent.name} in Guwahati | ${BUSINESS.name}`
    : `${category.name} in Guwahati – Buy Crompton ${category.name} | ${BUSINESS.name}`;
  const description = clip(
    [
      category.description,
      childNames.length ? `Shop ${childNames.join(", ")}.` : "",
      `Genuine Crompton products from ${BUSINESS.name}, Guwahati.`,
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
        `Buy ${product.name} at ${inr(price)}${save ? ` (MRP ${inr(mrp)}, save ${save}%)` : ""}.`,
        specs ? `${specs}.` : "",
        `${product.stock > 0 ? "In stock" : "Currently out of stock"} at ${BUSINESS.name}, Guwahati — delivery across Assam.`,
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
    title: `${product.name} – Buy in Guwahati | ${BUSINESS.name}`,
    description,
    path,
    image: images[0] || null,
    type: "product",
    price,
    jsonLd: [productLd, breadcrumbJsonLd(siteUrl, crumbs)],
    crumbs,
  };
}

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
