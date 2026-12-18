import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ANNOUNCEMENTS, ANNOUNCEMENT_INTERVAL } from "../../config/announcements.js";
import { useDeliveryRules } from "../../hooks/useDeliveryRules.js";
import { freeDeliveryFrom } from "../../utils/delivery.js";

// "**word**" in a message → highlighted word.
function renderText(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") ? (
      <strong key={i} className="font-extrabold">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    )
  );
}

/**
 * The offers strip at the top of every store page (messages in
 * config/announcements.js). Electric-yellow on brand navy so it's the first
 * thing the eye lands on; rotates every few seconds, pauses on hover/focus,
 * arrows on wider screens, no motion for reduced-motion visitors.
 */
export default function AnnouncementBar() {
  const freeFrom = freeDeliveryFrom(useDeliveryRules());
  const fill = (t) => (t ? t.replaceAll("{FREE_FROM}", `₹${Number(freeFrom).toLocaleString("en-IN")}`) : t);
  const items = ANNOUNCEMENTS.filter((a) => a?.text && (freeFrom != null || !a.text.includes("{FREE_FROM}"))).map(
    (a) => ({ ...a, text: fill(a.text), short: fill(a.short) })
  );
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length < 2) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % items.length), ANNOUNCEMENT_INTERVAL * 1000);
    return () => clearInterval(id);
  }, [paused, items.length]);

  if (!items.length) return null;
  const item = items[index % items.length];
  const go = (step) => setIndex((i) => (i + step + items.length) % items.length);

  const arrow =
    "hidden h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#1b1850] transition-colors hover:bg-[#1b1850]/10 md:flex";

  return (
    <div
      className="relative overflow-hidden bg-gradient-to-r from-[#FFC21A] via-[#FFE14D] to-[#FFC21A] text-[#1b1850]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* soft shine sweeping across now and then */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent motion-safe:animate-[ic-shine_4.5s_ease-in-out_infinite] motion-reduce:hidden"
      />

      <div className="relative mx-auto flex max-w-[1360px] items-center justify-center gap-2 px-3 py-1.5 sm:gap-3 sm:px-gutter sm:py-2">
        {items.length > 1 && (
          <button type="button" className={arrow} onClick={() => go(-1)} aria-label="Previous offer">
            <span className="material-symbols-outlined text-[20px]">chevron_left</span>
          </button>
        )}

        <p
          key={index}
          aria-live="polite"
          className="flex min-w-0 items-center justify-center gap-2 text-[12.5px] font-semibold leading-tight sm:gap-2.5 sm:text-sm motion-safe:animate-[ic-fade_400ms_ease-out]"
        >
          {item.icon && (
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1b1850] text-[#FFD43B] sm:h-7 sm:w-7">
              <span className="material-symbols-outlined text-[15px] sm:text-[17px]">{item.icon}</span>
            </span>
          )}
          <span className="truncate sm:hidden">{renderText(item.short || item.text)}</span>
          <span className="hidden truncate sm:inline">{renderText(item.text)}</span>
          {item.code && (
            <span className="shrink-0 rounded-md border border-dashed border-[#1b1850]/50 bg-white/70 px-1.5 py-0.5 font-mono text-[11px] font-bold tracking-wider sm:px-2 sm:text-xs">
              {item.code}
            </span>
          )}
          {item.link && (
            <Link
              to={item.link.to}
              className="shrink-0 whitespace-nowrap rounded-full bg-[#1b1850] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm transition-transform hover:scale-105 sm:px-3.5 sm:text-xs"
            >
              <span className="sm:hidden">{item.link.short || item.link.label}</span>
              <span className="hidden sm:inline">{item.link.label}</span> →
            </Link>
          )}
        </p>

        {items.length > 1 && (
          <button type="button" className={arrow} onClick={() => go(1)} aria-label="Next offer">
            <span className="material-symbols-outlined text-[20px]">chevron_right</span>
          </button>
        )}

      </div>
    </div>
  );
}
