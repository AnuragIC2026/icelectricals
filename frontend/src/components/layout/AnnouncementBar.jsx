import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ANNOUNCEMENTS, ANNOUNCEMENT_INTERVAL } from "../../config/announcements.js";

/**
 * The dark strip at the top of every store page: rotating offers and notices
 * from config/announcements.js. Pauses on hover/focus; arrows on wider
 * screens; no fade for visitors who prefer reduced motion.
 */
export default function AnnouncementBar() {
  const items = ANNOUNCEMENTS.filter((a) => a?.text);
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
    "-my-1 hidden h-5 w-5 shrink-0 items-center justify-center rounded-full text-on-primary/70 transition-colors hover:bg-white/10 hover:text-on-primary sm:flex";

  return (
    <div
      className="bg-primary-container text-on-primary px-3 py-1.5 sm:px-gutter sm:py-space-xs"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="mx-auto flex max-w-[1360px] items-center justify-center gap-2 text-[11px] sm:gap-3 sm:text-body-sm sm:font-body-sm">
        {items.length > 1 && (
          <button type="button" className={arrow} onClick={() => go(-1)} aria-label="Previous offer">
            <span className="material-symbols-outlined text-[16px]">chevron_left</span>
          </button>
        )}

        <p
          key={index}
          aria-live="polite"
          className="flex min-w-0 items-center justify-center gap-1.5 motion-safe:animate-[ic-fade_400ms_ease-out]"
        >
          {item.icon && (
            <span className="material-symbols-outlined shrink-0 text-[14px] text-secondary-container sm:text-[16px]">
              {item.icon}
            </span>
          )}
          <span className="truncate">{item.text}</span>
          {item.link && (
            <Link
              to={item.link.to}
              className="ml-1 shrink-0 whitespace-nowrap font-semibold text-secondary-fixed underline-offset-2 hover:underline"
            >
              {item.link.label} →
            </Link>
          )}
        </p>

        {items.length > 1 && (
          <button type="button" className={arrow} onClick={() => go(1)} aria-label="Next offer">
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          </button>
        )}
      </div>
    </div>
  );
}
