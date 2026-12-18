import { Link, useLocation } from "react-router-dom";
import MegaNav from "./megamenu/MegaNav.jsx";
import HeaderSearch, { MobileSearch } from "./HeaderSearch.jsx";
import { ROUTES } from "../../config/navRoutes.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useCart } from "../../context/CartContext.jsx";
import { useWishlist } from "../../context/WishlistContext.jsx";
import logo from "../../assets/images/ic-logo.webp";
import AnnouncementBar from "./AnnouncementBar.jsx";


// Header ported 1:1 from the reference design (code.html). Wired to the app:
// live cart/wishlist counts + total, route links, account link, search.
export default function Header() {
  const { isAuthenticated } = useAuth();
  const { itemCount, subtotal } = useCart();
  const { count: wishlistCount } = useWishlist();
  const location = useLocation();
  const { pathname, hash } = location;

  const cartTotal =
    "₹" + Number(subtotal || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const accountTo = isAuthenticated ? "/account" : "/login";

  // Reference shows "Premium Fans" active on the home page; other items follow the current route/section.
  function isActive(key) {
    const [path, anchor] = ROUTES[key].split("#");
    if (anchor) return pathname === "/" && (hash === "#" + anchor || (!hash && key === "premium-fans"));
    return pathname === path || pathname.startsWith(path + "/");
  }

  return (
      <header className="fixed top-0 left-0 w-full z-50 shadow-[0_1px_8px_rgba(0,0,0,0.06)]">
        {/* Top strip: rotating offers — edit them in config/announcements.js */}
        <AnnouncementBar />
        {/* Phones: tighter padding, gaps and logo so every icon fits down to 320px
            (also with Android's larger text setting). sm and up are unchanged. */}
        <div className="bg-surface-container-lowest py-space-sm px-3 sm:px-gutter">
          <div className="max-w-[1360px] mx-auto flex min-h-12 items-center justify-between gap-2 sm:gap-space-md">
            <div className="flex items-center gap-space-md flex-shrink min-w-0">
              <Link to="/">
              <img alt="IC Electricals Guwahati – home" width="131" height="48" className="h-9 sm:h-12 w-auto max-w-full object-contain" src={logo} />
          </Link>
            </div>
            <HeaderSearch />
            <div className="flex flex-shrink-0 items-center gap-1 sm:gap-space-md">
              <MobileSearch />
              <Link to={ROUTES["contact-us"]} className="hidden sm:flex items-center gap-1.5 text-text-secondary hover:text-secondary transition-colors font-label-md text-label-md">
                <span className="material-symbols-outlined text-[20px]">
                  support_agent
                </span>
                <span className="">
                  Support
                </span>
              </Link>
              <Link to={ROUTES["wishlist"]} className="flex flex-shrink-0 items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full hover:bg-surface-container-low text-text-secondary hover:text-secondary transition-colors relative">
                <span className="material-symbols-outlined text-[22px]">
                  favorite
                </span>
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-energy-amber text-on-primary font-label-sm text-label-sm flex items-center justify-center">
                  {wishlistCount}
                </span>
              </Link>
              <Link to={ROUTES["cart"]} className="flex flex-shrink-0 items-center gap-2 bg-surface-container-low hover:bg-surface-container px-2.5 sm:px-3 py-1.5 rounded-full text-on-surface transition-colors">
                <div className="relative flex items-center justify-center">
                  <span className="material-symbols-outlined text-secondary text-[22px]">
                    shopping_bag
                  </span>
                  <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-discount-emerald text-on-primary font-label-sm text-label-sm flex items-center justify-center">
                    {itemCount}
                  </span>
                </div>
                <div className="hidden xl:flex flex-col text-left leading-tight">
                 
                  <span className="font-label-md text-label-md text-primary font-bold">
                    {cartTotal}
                  </span>
                </div>
              </Link>
              <Link to={accountTo} state={isAuthenticated ? undefined : { from: location }} aria-label={isAuthenticated ? "My account" : "Log in"} className="w-8 h-8 flex-shrink-0 rounded-full bg-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-on-primary text-[18px]">
                  person
                </span>
              </Link>
            </div>
          </div>
        </div>
        <MegaNav isActive={isActive} />
      </header>
  );
}
