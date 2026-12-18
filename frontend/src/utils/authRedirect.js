/**
 * Where to send a shopper after they log in or sign up: back to the page they
 * came from (a product, the cart, checkout...). Pages linking to /login or
 * /register pass `state={{ from: location }}`; the login and sign-up pages
 * hand it on to each other, so it survives "Create account" / "Log in" links.
 * Only paths inside this site are used (never a full URL), and never another
 * sign-in page.
 */
const AUTH_PAGES = ["/login", "/register", "/forgot-password", "/reset-password"];

export function returnPath(location, fallback) {
  const from = location?.state?.from;
  const path = typeof from === "string" ? from : from?.pathname;
  if (!path || !path.startsWith("/") || path.startsWith("//") || AUTH_PAGES.includes(path)) return fallback;
  return path + (from?.search || "") + (from?.hash || "");
}

/** State to carry along on links between the login and sign-up pages. */
export const carryFrom = (location) => (location?.state?.from ? { from: location.state.from } : undefined);
