import { useEffect } from "react";
import { STORE_URL } from "../config/sites.js";
import { BUSINESS, absoluteUrl, businessJsonLd } from "./meta.js";

const IS_DEMO = import.meta.env.VITE_DEMO === "true";

/** The store's public address, absolute (works for relative demo paths too). */
export const SITE_URL = new URL(STORE_URL, typeof window !== "undefined" ? window.location.origin : "http://localhost").toString();

const DEFAULT_IMAGE = "og-image.jpg";
const LOGO = "logo.png";

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (content == null || content === "") {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!href) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function setJsonLd(items) {
  document.head.querySelectorAll('script[data-seo="jsonld"]').forEach((el) => el.remove());
  for (const item of items) {
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.dataset.seo = "jsonld";
    el.textContent = JSON.stringify(item);
    document.head.appendChild(el);
  }
}

/**
 * Sets the page's <title>, description, canonical URL, Open Graph / Twitter
 * share preview and JSON-LD. Pass the object from one of the builders in
 * ./meta.js. Every routed store page renders one of these.
 */
export default function Seo({ meta }) {
  useSeo(meta);
  return null;
}

/** Hook form of <Seo>: call once near the top of a page component. */
export function useSeo(meta) {
  const key = JSON.stringify(meta);
  useEffect(() => {
    if (!meta) return;
    const url = absoluteUrl(SITE_URL, meta.path || "/");
    const image = absoluteUrl(SITE_URL, meta.image || DEFAULT_IMAGE);
    const noindex = IS_DEMO || meta.noindex;

    document.title = meta.title;
    setMeta("name", "description", meta.description);
    setMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large");
    setCanonical(noindex ? null : url);

    setMeta("property", "og:site_name", BUSINESS.name);
    setMeta("property", "og:locale", "en_IN");
    setMeta("property", "og:type", meta.type === "product" ? "product" : "website");
    setMeta("property", "og:title", meta.title);
    setMeta("property", "og:description", meta.description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", image);
    setMeta("property", "product:price:amount", meta.price != null ? String(meta.price) : null);
    setMeta("property", "product:price:currency", meta.price != null ? "INR" : null);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", meta.title);
    setMeta("name", "twitter:description", meta.description);
    setMeta("name", "twitter:image", image);

    setJsonLd(noindex ? [] : [businessJsonLd(SITE_URL, absoluteUrl(SITE_URL, LOGO)), ...(meta.jsonLd || [])]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

// The pages hold camelCase objects from services/catalogApi.js; the meta
// builders take the API's snake_case rows. These convert back.
export function rawProduct(p) {
  return {
    slug: p.slug,
    name: p.name,
    price: p.price,
    sale_price: p.salePrice,
    stock: p.stock,
    specs: p.specs,
    images: p.images,
    image: p.image,
    description: p.description,
    sku: p.sku,
    rating: p.rating,
    review_count: p.reviewCount,
    category_slug: p.category,
    category_name: p.categoryName,
    subcategory_slug: p.subcategory,
    subcategory_name: p.subcategoryName,
  };
}

export function rawCategory(c) {
  return {
    slug: c.slug,
    name: c.name,
    description: c.description,
    children: c.children,
    ancestors: c.ancestors,
    banner_url: c.banner,
    image_url: c.image,
  };
}
