/**
 * Where each half of the site lives. The store and the admin panel are built
 * separately (see package.json scripts) and hosted on different domains:
 *
 *   store  → https://icelectricalsguwahati.com        (npm run build)
 *   admin  → https://icadmin.icelectricalsguwahati.com  (npm run build:admin)
 *
 * Set VITE_STORE_URL / VITE_ADMIN_URL in .env.production so each app can link
 * to the other. Defaults suit local development (store :5173, admin :5174).
 */
export const IS_ADMIN_APP = import.meta.env.VITE_APP === "admin";

const withSlash = (url) => (url.endsWith("/") ? url : `${url}/`);

export const STORE_URL = withSlash(import.meta.env.VITE_STORE_URL || "http://localhost:5173/");
export const ADMIN_URL = withSlash(import.meta.env.VITE_ADMIN_URL || "http://localhost:5174/");
