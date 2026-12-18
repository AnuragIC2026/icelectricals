import { Link } from "react-router-dom";
import { faqGroups } from "../../config/faq.js";
import { useDeliveryRules } from "../../hooks/useDeliveryRules.js";
import { CONTACT } from "../../config/contact.js";
import { useSeo } from "../../seo/Seo.jsx";
import { faqMeta } from "../../seo/meta.js";

export default function Faq() {
  const FAQ_GROUPS = faqGroups(useDeliveryRules());
  useSeo(faqMeta(FAQ_GROUPS));

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">Help</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
          Frequently asked questions
        </h1>
        <p className="mt-4 text-base leading-relaxed text-neutral-600">
          Delivery in Guwahati, payments, returns, warranty and IC Points. Can&apos;t find your answer?{" "}
          <Link to="/contact" className="font-semibold text-brand-600 hover:underline">
            Contact us
          </Link>
          .
        </p>
      </header>

      <div className="mt-10 grid max-w-4xl gap-10">
        {FAQ_GROUPS.map((group) => (
          <section key={group.title}>
            <h2 className="font-display text-xl font-bold text-neutral-900">{group.title}</h2>
            <div className="mt-4 divide-y divide-neutral-200 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
              {group.items.map((item) => (
                <details key={item.q} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[15px] font-semibold text-neutral-900 hover:bg-neutral-50 [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span className="material-symbols-outlined shrink-0 text-[22px] text-neutral-400 transition-transform group-open:rotate-180">
                      expand_more
                    </span>
                  </summary>
                  <p className="px-5 pb-5 text-[15px] leading-relaxed text-neutral-600">{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-12 max-w-4xl rounded-2xl bg-neutral-900 p-6 text-white sm:p-8">
        <p className="font-display text-lg font-bold">Still have a question?</p>
        <p className="mt-1 text-sm text-neutral-300">{CONTACT.hours}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href={CONTACT.phoneHref} className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-neutral-900 hover:bg-neutral-100">
            Call {CONTACT.phoneDisplay}
          </a>
          <Link to="/contact" className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold hover:bg-white/10">
            Send an enquiry
          </Link>
        </div>
      </div>
    </div>
  );
}
