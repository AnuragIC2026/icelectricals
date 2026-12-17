import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { LEGAL } from "../../config/legal.js";

/**
 * Shared layout for Privacy Policy, Terms of Service and Delivery & Returns:
 * title, last-updated date, a contents list (sticky on desktop) and the
 * sections. `sections` = [{ id, title, body }] where body is JSX.
 */
export default function PolicyPage({ title, intro, sections }) {
  // Links like /return-policy → /shipping-policy#returns: jump to that section.
  const { hash } = useLocation();
  useEffect(() => {
    // No "return" here: newer browsers make scrollTo() return a Promise, and React
    // would try to call that as a clean-up function when the page closes.
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">IC Electricals</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-neutral-500">Last updated: {LEGAL.lastUpdated}</p>
        {intro && <p className="mt-5 text-base leading-relaxed text-neutral-700">{intro}</p>}
      </header>

      <div className="mt-10 flex flex-col gap-10 lg:flex-row">
        <nav aria-label="On this page" className="lg:w-60 lg:shrink-0">
          <div className="rounded-2xl border border-neutral-200/70 bg-white p-4 lg:sticky lg:top-40">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-neutral-400">On this page</p>
            <ol className="space-y-1.5 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-neutral-600 hover:text-brand-600">
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <div className="min-w-0 max-w-3xl flex-1 space-y-10">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-44">
              <h2 className="font-display text-xl font-bold text-neutral-900">
                {i + 1}. {s.title}
              </h2>
              <div className="policy-body mt-3 space-y-3 text-[15px] leading-relaxed text-neutral-700">{s.body}</div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Grievance officer + contact block used on all three pages. */
export function GrievanceContact({ contact }) {
  const g = LEGAL.grievanceOfficer;
  return (
    <div className="rounded-2xl border border-neutral-200/70 bg-neutral-50 p-5 text-sm">
      <p className="font-semibold text-neutral-900">
        {g.name ? `${g.name}, ${g.title}` : g.title}
      </p>
      <p className="mt-1">{LEGAL.legalName}</p>
      <p className="mt-2">
        Email:{" "}
        <a href={`mailto:${contact.email}`} className="font-medium text-brand-600 hover:underline">
          {contact.email}
        </a>
        <br />
        Phone:{" "}
        <a href={contact.phoneHref} className="font-medium text-brand-600 hover:underline">
          {contact.phoneDisplay}
        </a>
        <br />
        Hours: {contact.hours}
      </p>
    </div>
  );
}
