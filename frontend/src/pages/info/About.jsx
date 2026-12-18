import { Link } from "react-router-dom";
import { LEGAL, POLICY } from "../../config/legal.js";
import { POINTS_NAME } from "../../config/points.js";
import { useDeliveryRules } from "../../hooks/useDeliveryRules.js";
import { freeDeliveryFrom } from "../../utils/delivery.js";
import { useSeo } from "../../seo/Seo.jsx";
import { infoMeta } from "../../seo/meta.js";

const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

const PROMISES = [
  { icon: "verified", title: "Genuine brands", text: "Crompton and other leading brands, each with its manufacturer's warranty." },
  { icon: "local_shipping", title: `Fast ${POLICY.deliveryArea} delivery`, text: `Usually ${POLICY.deliveryTime}.` },
  { icon: "assignment_return", title: `${POLICY.returnDays}-day returns`, text: `Unused items in original packaging. Refunds in ${POLICY.refundDays}.` },
  { icon: "receipt_long", title: "GST invoices", text: "Add your GSTIN at checkout for a business invoice." },
  { icon: "stars", title: POINTS_NAME, text: "Earn points on every order and use them on the next one." },
  { icon: "lock", title: "Secure payments", text: "UPI, cards and net banking through Razorpay." },
];

export default function About() {
  const freeFrom = freeDeliveryFrom(useDeliveryRules());
  useSeo(
    infoMeta(
      "About Us",
      "/about",
      `IC Electricals is a Guwahati online store for Crompton and other top brands — BLDC and ceiling fans, water heaters, LED lights and appliances, delivered across ${POLICY.deliveryArea}.`
    )
  );

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">About us</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
          Electricals for Guwahati homes and businesses
        </h1>
        <div className="mt-5 space-y-4 text-base leading-relaxed text-neutral-700">
          <p>
            IC Electricals is an online store for fans, water heaters, lights and home appliances, delivering across{" "}
            {POLICY.deliveryArea}. We stock Crompton and other leading brands — from energy-saving BLDC fans and
            ceiling fans to geysers, LED lighting, air coolers and kitchen appliances.
          </p>
          <p>
            We serve households, offices, shops, architects, contractors and apartment projects. Order online, or talk
            to us for bulk quantities and project quotes.
          </p>
        </div>
      </header>

      <section className="mt-12">
        <h2 className="font-display text-xl font-bold text-neutral-900">What you can count on</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROMISES.map((p) => (p.icon === "local_shipping" && freeFrom != null ? { ...p, text: `${p.text} Free from ${inr(freeFrom)}.` } : p)).map((p) => (
            <div key={p.title} className="rounded-2xl border border-neutral-200 bg-white p-5">
              <span className="material-symbols-outlined text-[28px] text-brand-600">{p.icon}</span>
              <p className="mt-3 font-semibold text-neutral-900">{p.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-neutral-600">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 max-w-3xl rounded-2xl bg-neutral-50 p-6 text-sm leading-relaxed text-neutral-600">
        <p>
          <span className="font-semibold text-neutral-900">{LEGAL.legalName}</span> is {LEGAL.constitution} registered
          in Assam (GSTIN {LEGAL.gstin}). Full business details are in our{" "}
          <Link to="/terms#about" className="font-semibold text-brand-600 hover:underline">Terms</Link>.
        </p>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/shop" className="rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold text-white hover:bg-neutral-800">
          Shop now
        </Link>
        <Link to="/contact" className="rounded-full border border-neutral-300 px-6 py-3 text-sm font-semibold text-neutral-900 hover:bg-neutral-50">
          Contact us
        </Link>
      </div>
    </div>
  );
}
