import { Link } from "react-router-dom";
import { CONTACT } from "../../config/contact.js";
import { POLICY } from "../../config/legal.js";
import EnquiryForm from "../../components/contact/EnquiryForm.jsx";
import { useSeo } from "../../seo/Seo.jsx";
import { infoMeta } from "../../seo/meta.js";

const WAYS = [
  { icon: "call", label: "Call us", value: CONTACT.phoneDisplay, href: CONTACT.phoneHref },
  { icon: "mail", label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}` },
  { icon: "schedule", label: "Working hours", value: CONTACT.hours },
  { icon: "local_shipping", label: "Delivery", value: `Online store — delivering across ${POLICY.deliveryArea}` },
];

export default function Contact() {
  useSeo(
    infoMeta(
      "Contact Us",
      "/contact",
      `Contact IC Electricals, Guwahati — call ${CONTACT.phoneDisplay} or send an enquiry for products, bulk orders, installation or warranty help. ${CONTACT.hours}.`
    )
  );

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">Contact</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
          Talk to IC Electricals
        </h1>
        <p className="mt-4 text-base leading-relaxed text-neutral-600">
          Questions about a product, a bulk or project order, an existing order, installation or warranty? Call us or
          send a message and we&apos;ll get back to you during working hours.
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4">
          {WAYS.map((w) => {
            const inner = (
              <>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <span className="material-symbols-outlined text-[22px]">{w.icon}</span>
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold uppercase tracking-wider text-neutral-400">{w.label}</span>
                  <span className="mt-0.5 block break-words text-[15px] font-semibold text-neutral-900">{w.value}</span>
                </span>
              </>
            );
            return w.href ? (
              <a key={w.label} href={w.href} className="flex items-start gap-4 rounded-2xl border border-neutral-200 bg-white p-4 transition-colors hover:border-brand-300">
                {inner}
              </a>
            ) : (
              <div key={w.label} className="flex items-start gap-4 rounded-2xl border border-neutral-200 bg-white p-4">
                {inner}
              </div>
            );
          })}
          <div className="rounded-2xl bg-neutral-50 p-4 text-sm leading-relaxed text-neutral-600">
            About an order? Check{" "}
            <Link to="/account/orders" className="font-semibold text-brand-600 hover:underline">My Orders</Link>{" "}
            first, or see{" "}
            <Link to="/shipping-policy" className="font-semibold text-brand-600 hover:underline">Delivery &amp; Returns</Link>{" "}
            and the{" "}
            <Link to="/faq" className="font-semibold text-brand-600 hover:underline">FAQ</Link>.
          </div>
        </div>

        <div className="relative rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 lg:col-span-8">
          <h2 className="font-display text-xl font-bold text-neutral-900">Send an enquiry</h2>
          <p className="mt-1 text-sm text-neutral-500">We usually call back the same working day.</p>
          <EnquiryForm idPrefix="contact-page" />
        </div>
      </div>
    </div>
  );
}
