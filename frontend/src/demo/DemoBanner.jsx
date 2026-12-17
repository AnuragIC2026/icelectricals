import { useEffect, useState } from "react";
import { IS_DEMO, setToken, clearToken } from "../services/api.js";
import { IS_ADMIN_APP, STORE_URL, ADMIN_URL } from "../config/sites.js";

/**
 * Floating "Demo preview" panel shown only in demo builds (VITE_DEMO=true):
 * explains that the data is sample data, gives one-click logins for the
 * customer account and the admin panel, and can reset the demo.
 */
export default function DemoBanner() {
  const [demo, setDemo] = useState(null);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    // Inline check (not IS_DEMO) so normal builds drop the demo data entirely.
    if (import.meta.env.VITE_DEMO !== "true") return;
    import("./demoApi.js").then(setDemo);
    try {
      if (sessionStorage.getItem("ic_demo_banner") === "closed") setOpen(false);
    } catch {
      // ignore
    }
  }, []);

  if (!IS_DEMO || !demo) return null;

  // On GitHub Pages the store and admin demos share one origin, so a token set
  // here is seen by both apps.
  const loginAs = (role) => {
    setToken(`demo-${role}`);
    window.location.href = role === "admin" ? `${ADMIN_URL}dashboard` : `${STORE_URL}account`;
  };
  const reset = () => {
    demo.resetDemo();
    clearToken();
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith("hale_"))
        .forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore
    }
    window.location.href = IS_ADMIN_APP ? ADMIN_URL : STORE_URL;
  };
  const toggle = (next) => {
    setOpen(next);
    try {
      sessionStorage.setItem("ic_demo_banner", next ? "open" : "closed");
    } catch {
      // ignore
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => toggle(true)}
        className="fixed bottom-4 left-4 z-[100] rounded-full bg-[#27235F] px-4 py-2 text-xs font-semibold text-white shadow-lg"
      >
        Demo preview
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 z-[100] w-[min(340px,calc(100vw-2rem))] rounded-xl bg-[#27235F] p-4 text-white shadow-2xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold">Demo preview</p>
          <p className="mt-1 text-xs leading-relaxed text-white/80">
            Sample data, no live server. Changes stay in this browser only. Online payment and photo
            upload are off.
          </p>
        </div>
        <button
          type="button"
          onClick={() => toggle(false)}
          aria-label="Minimise demo panel"
          className="text-lg leading-none text-white/70 hover:text-white"
        >
          ×
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => loginAs("admin")}
          className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#27235F] hover:bg-white/90"
        >
          Open admin panel
        </button>
        <button
          type="button"
          onClick={() => loginAs("customer")}
          className="rounded-lg border border-white/40 px-3 py-2 text-xs font-semibold hover:bg-white/10"
        >
          Log in as customer
        </button>
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-white/70">
        Admin: {demo.DEMO_ACCOUNTS.admin.email} / {demo.DEMO_ACCOUNTS.admin.password}
        <br />
        Customer: {demo.DEMO_ACCOUNTS.customer.email} / {demo.DEMO_ACCOUNTS.customer.password}
      </p>
      <button type="button" onClick={reset} className="mt-2 text-[11px] font-semibold text-white/80 underline">
        Reset demo data
      </button>
    </div>
  );
}
