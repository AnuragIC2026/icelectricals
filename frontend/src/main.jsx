import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CategoriesProvider } from "./context/CategoriesContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import { WishlistProvider } from "./context/WishlistContext.jsx";
import DemoBanner from "./demo/DemoBanner.jsx";
import FirstOrderPopup from "./components/home/FirstOrderPopup.jsx";
import { IS_ADMIN_APP } from "./config/sites.js";
import ScrollToTop from "./components/layout/ScrollToTop.jsx";
import "./index.css";

// One codebase, two apps. VITE_APP=admin builds the admin panel (for
// admin.<domain>); anything else builds the store. The flag is fixed at build
// time, so each build only contains its own app.
// The ternary is resolved at build time, so the other app is never emitted.
// The check is written inline (not via IS_ADMIN_APP) so each build drops the other app's code entirely.
const RootApp = lazy(
  import.meta.env.VITE_APP === "admin" ? () => import("./AdminApp.jsx") : () => import("./App.jsx")
);

// GitHub Pages demo: its 404.html sends deep links here as ?p=/some/path —
// put the real path back before the router reads it.
const redirected = new URLSearchParams(window.location.search).get("p");
if (redirected) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  window.history.replaceState(null, "", base + redirected);
}

const basename = import.meta.env.BASE_URL.replace(/\/$/, "");

const store = (
  <CategoriesProvider>
    <CartProvider>
      <WishlistProvider>
        <DemoBanner />
        <RootApp />
        <FirstOrderPopup />
      </WishlistProvider>
    </CartProvider>
  </CategoriesProvider>
);

const admin = (
  <>
    <DemoBanner />
    <RootApp />
  </>
);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* basename lets an app live under a sub-path, e.g. GitHub Pages /icelectricals/ */}
    <BrowserRouter basename={basename}>
      <ScrollToTop />
      <AuthProvider>
        <Suspense fallback={null}>{IS_ADMIN_APP ? admin : store}</Suspense>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
