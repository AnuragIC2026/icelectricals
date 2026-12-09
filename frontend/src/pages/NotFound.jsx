import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCategories } from "../context/CategoriesContext.jsx";
import { useSeo } from "../seo/Seo.jsx";
import { privateMeta } from "../seo/meta.js";

/** The "0" in 404: a hanging bulb that flickers like a blown fuse. */
function FlickerBulb() {
  return (
    <svg viewBox="0 0 120 190" className="h-[1.15em] w-auto" aria-hidden="true">
      <g className="origin-top motion-safe:animate-[ic-swing_3.2s_ease-in-out_infinite]" style={{ transformOrigin: "60px 0px" }}>
        {/* cord */}
        <line x1="60" y1="0" x2="60" y2="52" stroke="#1b1850" strokeWidth="4" strokeLinecap="round" />
        {/* glow */}
        <circle cx="60" cy="118" r="58" fill="#FFD43B" className="motion-safe:animate-[ic-flicker_2.6s_linear_infinite]" opacity="0.35" />
        {/* cap */}
        <rect x="44" y="50" width="32" height="26" rx="5" fill="#1b1850" />
        <rect x="44" y="58" width="32" height="3" fill="#FFD43B" opacity="0.6" />
        <rect x="44" y="66" width="32" height="3" fill="#FFD43B" opacity="0.6" />
        {/* glass */}
        <path
          d="M60 76 C30 76 18 98 18 118 C18 140 34 150 40 162 L80 162 C86 150 102 140 102 118 C102 98 90 76 60 76 Z"
          fill="#FFF6CC"
          stroke="#1b1850"
          strokeWidth="4"
          className="motion-safe:animate-[ic-flicker_2.6s_linear_infinite]"
        />
        {/* filament: two support wires, the coil between them has snapped */}
        <path d="M48 162 L48 128" stroke="#1b1850" strokeWidth="3" strokeLinecap="round" />
        <path d="M72 162 L72 128" stroke="#1b1850" strokeWidth="3" strokeLinecap="round" />
        <path d="M48 128 q3 -6 6 0 q3 6 6 -1" fill="none" stroke="#1b1850" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M72 128 q-3 -6 -6 0" fill="none" stroke="#1b1850" strokeWidth="2.5" strokeLinecap="round" />
        {/* spark */}
        <path d="M63 112 l4 -9 l-1.5 6.5 l6 -2 l-8.5 11 l1.5 -6.5 Z" fill="#FF8A00" className="motion-safe:animate-[ic-spark_2.6s_linear_infinite]" />
        {/* base */}
        <rect x="40" y="162" width="40" height="10" rx="3" fill="#1b1850" />
        <rect x="46" y="174" width="28" height="8" rx="3" fill="#1b1850" />
      </g>
    </svg>
  );
}

/**
 * Friendly 404 in the store's navy + electric-yellow theme. Also used when a
 * product or category link is dead (pass `title`/`message`). Always noindex.
 */
export default function NotFound({
  title = "Oops! This page blew a fuse.",
  message = "The page you're looking for has been switched off or moved. Let's get you back on.",
}) {
  const { pathname } = useLocation();
  useSeo(privateMeta("Page not found", pathname));
  const navigate = useNavigate();
  const { categories } = useCategories();
  const [q, setQ] = useState("");

  return (
    <section className="relative overflow-hidden px-4 py-14 sm:py-20">
      {/* soft yellow halo behind the bulb */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-6 h-72 w-72 -translate-x-1/2 rounded-full bg-[#FFD43B]/25 blur-3xl"
      />

      <div className="relative mx-auto max-w-2xl text-center">
        <p
          className="flex items-end justify-center gap-1 font-display text-[7rem] font-extrabold leading-none text-[#1b1850] sm:text-[9rem]"
          aria-label="404"
        >
          <span>4</span>
          <FlickerBulb />
          <span>4</span>
        </p>

        <h1 className="mt-6 font-display text-2xl font-bold text-neutral-900 sm:text-3xl">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-neutral-600">{message}</p>

        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
          }}
          className="mx-auto mt-8 flex max-w-md items-center gap-2 rounded-full border-2 border-[#1b1850]/15 bg-white p-1.5 pl-5 shadow-sm focus-within:border-[#1b1850]/40"
        >
          <label htmlFor="nf-search" className="sr-only">
            Search products
          </label>
          <input
            id="nf-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search fans, geysers, lights…"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
          <button type="submit" className="rounded-full bg-[#1b1850] px-4 py-2 text-sm font-semibold text-white hover:bg-[#28246f]">
            Search
          </button>
        </form>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="rounded-full bg-[#FFD43B] px-6 py-2.5 text-sm font-bold text-[#1b1850] shadow-sm transition-transform hover:scale-105"
          >
            Back to home
          </Link>
          <Link
            to="/shop"
            className="rounded-full border-2 border-[#1b1850] px-6 py-2 text-sm font-bold text-[#1b1850] transition-colors hover:bg-[#1b1850] hover:text-white"
          >
            Shop all products
          </Link>
        </div>

        {categories?.length > 0 && (
          <div className="mt-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Or switch on a category</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {categories.slice(0, 6).map((c) => (
                <Link
                  key={c.slug}
                  to={`/category/${c.slug}`}
                  className="rounded-full bg-white px-4 py-1.5 text-sm font-medium text-neutral-700 ring-1 ring-neutral-200 transition-colors hover:bg-[#1b1850] hover:text-white hover:ring-[#1b1850]"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        <p className="mt-10 text-xs text-neutral-400">Our electrician has been notified. (Not really — but the links above work.)</p>
      </div>
    </section>
  );
}
