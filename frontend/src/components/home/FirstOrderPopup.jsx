import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useFirstOrderOffer } from "../../hooks/useFirstOrderOffer.js";

const SEEN_KEY = "ic_first_order_popup_v1";
const SHOW_AFTER_MS = 6000;
const HIDE_FOR_DAYS = 14;
// Don't interrupt people who are mid-purchase or logging in.
const QUIET_PATHS = ["/cart", "/checkout", "/order-success", "/login", "/register", "/forgot-password", "/reset-password", "/account"];

function recentlySeen() {
  try {
    const at = Number(localStorage.getItem(SEEN_KEY));
    return at && Date.now() - at < HIDE_FOR_DAYS * 86400000;
  } catch {
    return false;
  }
}
function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, String(Date.now()));
  } catch {
    // storage unavailable — the popup may show again next visit, which is fine
  }
}

/**
 * "₹100 off your first order" popup. Appears once (then not again for two
 * weeks) a few seconds into a visit, never on cart/checkout/account pages,
 * and never for customers who have already ordered.
 */
export default function FirstOrderPopup() {
  const { offer, eligible } = useFirstOrderOffer();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const closeRef = useRef(null);

  const quiet = QUIET_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  useEffect(() => {
    if (!eligible || quiet || open || recentlySeen()) return undefined;
    const t = setTimeout(() => setOpen(true), SHOW_AFTER_MS);
    return () => clearTimeout(t);
  }, [eligible, quiet, open]);

  useEffect(() => {
    if (!open) return undefined;
    markSeen();
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(offer.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked — the code is visible to type anyway
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="first-order-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl motion-safe:animate-[ic-fade_300ms_ease-out]"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close offer"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        <div className="bg-[#27235F] px-6 pb-7 pt-8 text-center text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Welcome offer</p>
          <h2 id="first-order-title" className="mt-2 font-display text-4xl font-bold">
            ₹{offer.discount} OFF
          </h2>
          <p className="mt-1 text-lg font-semibold">on your first order</p>
        </div>

        <div className="px-6 pb-6 pt-5 text-center">
          <p className="text-sm text-neutral-600">
            On orders above <strong>₹{offer.minOrder.toLocaleString("en-IN")}</strong>. Use this code at checkout:
          </p>
          <button
            type="button"
            onClick={copy}
            className="mx-auto mt-3 flex items-center gap-3 rounded-xl border-2 border-dashed border-[#27235F]/40 bg-[#27235F]/5 px-5 py-2.5 font-mono text-xl font-bold tracking-widest text-[#27235F]"
          >
            {offer.code}
            <span className="font-sans text-xs font-semibold tracking-normal text-[#27235F]/70">
              {copied ? "Copied!" : "Tap to copy"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate("/shop");
            }}
            className="mt-5 w-full rounded-xl bg-[#27235F] py-3 text-sm font-semibold text-white hover:bg-[#1d1a4a]"
          >
            Start shopping
          </button>
          <button type="button" onClick={() => setOpen(false)} className="mt-3 text-xs font-medium text-neutral-500 hover:text-neutral-800">
            No thanks
          </button>
          <p className="mt-3 text-[11px] text-neutral-400">One use per customer, on the first order only.</p>
        </div>
      </div>
    </div>
  );
}
