import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Starts every newly opened page at the top. Mounted once inside the router,
 * so it covers every page (product, category, shop, account, admin) without
 * per-page code.
 *
 * - Runs only when the path changes, so shop filters and sorting (which only
 *   change ?query) keep the current position.
 * - Skips Back/Forward (POP), so the browser's own history behaviour is unchanged.
 * - Skips links with a #anchor, so in-page anchors keep working.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (navigationType === "POP" || hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash, navigationType]);

  return null;
}
