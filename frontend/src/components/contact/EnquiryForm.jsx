import { useState } from "react";
import { api } from "../../services/api.js";
import { CONTACT } from "../../config/contact.js";

// Must match the backend list (enquiryController.TYPES).
export const ENQUIRY_TYPES = [
  "Product purchase",
  "Bulk / project order",
  "Installation & warranty help",
  "General question",
];

const FIELD =
  "w-full h-12 px-4 rounded-xl bg-surface-canvas border border-outline-variant focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none font-body-md text-body-md text-on-surface transition-all placeholder:text-text-muted";
const LABEL = "block font-label-lg text-label-lg text-on-surface mb-2 font-semibold";

const EMPTY = { name: "", phone: "", email: "", type: ENQUIRY_TYPES[0], message: "", website: "" };

/**
 * "Get in touch" form. Saves to the backend (admin → Enquiries) and the shop
 * gets an email alert. `defaultType` preselects the enquiry type.
 */
export default function EnquiryForm({ idPrefix = "contact", defaultType }) {
  const [form, setForm] = useState({ ...EMPTY, type: defaultType || EMPTY.type });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const id = (k) => `${idPrefix}-${k}`;

  async function handleSubmit(e) {
    e.preventDefault();
    if (form.name.trim().length < 2) return setError("Please enter your name.");
    if (!/^[+\d][\d\s-]{7,16}$/.test(form.phone.trim())) return setError("Please enter a valid phone number.");
    setStatus("sending");
    setError("");
    try {
      await api.post("/enquiries", form, { auth: false });
      setStatus("sent");
      setForm({ ...EMPTY, type: defaultType || EMPTY.type });
    } catch (err) {
      setStatus("error");
      setError(err.message || `Couldn't send. Please call us on ${CONTACT.phoneDisplay}.`);
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="mt-6 rounded-2xl border border-discount-emerald/30 bg-discount-emerald/10 p-6 text-center">
        <span className="material-symbols-outlined text-[40px] text-discount-emerald">check_circle</span>
        <p className="mt-2 font-title-lg text-title-lg text-primary">Thanks! We&apos;ve got your message.</p>
        <p className="mt-1 font-body-md text-body-md text-text-secondary">
          We&apos;ll call you back during working hours ({CONTACT.hoursShort}).
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-4 font-label-lg text-label-lg font-semibold text-secondary hover:underline"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
      {/* Honeypot: hidden from people, bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id("website")}>Leave this empty</label>
        <input id={id("website")} tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor={id("name")} className={LABEL}>Your name *</label>
          <input id={id("name")} className={FIELD} placeholder="e.g. Rahul Sharma" required maxLength={100} autoComplete="name" value={form.name} onChange={set("name")} />
        </div>
        <div>
          <label htmlFor={id("phone")} className={LABEL}>Phone number *</label>
          <input id={id("phone")} className={FIELD} placeholder="+91 XXXXX XXXXX" required type="tel" maxLength={18} autoComplete="tel" value={form.phone} onChange={set("phone")} />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor={id("email")} className={LABEL}>Email (optional)</label>
          <input id={id("email")} className={FIELD} placeholder="name@domain.com" type="email" maxLength={150} autoComplete="email" value={form.email} onChange={set("email")} />
        </div>
        <div>
          <label htmlFor={id("type")} className={LABEL}>What do you need?</label>
          <select id={id("type")} className={`${FIELD} cursor-pointer`} value={form.type} onChange={set("type")}>
            {ENQUIRY_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor={id("message")} className={LABEL}>Message</label>
        <textarea
          id={id("message")}
          className="w-full p-4 rounded-xl bg-surface-canvas border border-outline-variant focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none font-body-md text-body-md text-on-surface resize-none transition-all placeholder:text-text-muted"
          placeholder="Tell us the product, brand, quantity or the help you need…"
          rows="5"
          maxLength={2000}
          value={form.message}
          onChange={set("message")}
        ></textarea>
      </div>
      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 font-body-md text-body-md text-rose-700">
          {error}
        </p>
      )}
      <div className="flex items-center justify-between flex-wrap gap-4 pt-1">
        <div className="flex items-center gap-2 text-text-muted font-body-md text-body-md">
          <span className="material-symbols-outlined text-[20px] text-discount-emerald">lock</span>
          Used only to reply to you
        </div>
        <button
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-8 py-3.5 font-label-lg text-label-lg font-semibold text-on-primary shadow-md transition-all hover:bg-primary-container disabled:opacity-60 sm:ml-auto sm:w-auto"
          type="submit"
          disabled={status === "sending"}
        >
          <span>{status === "sending" ? "Sending…" : "Send enquiry"}</span>
          <span className="material-symbols-outlined text-[20px]">send</span>
        </button>
      </div>
    </form>
  );
}
