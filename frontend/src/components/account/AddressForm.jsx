import { useEffect, useRef, useState } from "react";
import TextField from "../ui/TextField.jsx";
import { api } from "../../services/api.js";

const PIN_RE = /^[1-9]\d{5}$/;
const pinCache = new Map();

export const EMPTY_ADDRESS_FORM = {
  label: "Home",
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  isDefault: false,
};

/**
 * The address input fields only — no <form> wrapper or submit buttons, so
 * callers (Addresses.jsx, Checkout.jsx) control their own submit behavior
 * and layout around it.
 */
export default function AddressForm({ form, fieldErrors = {}, onChange, showDefaultCheckbox = true }) {
  // PIN code lookup: a full 6-digit PIN fills City and State. Values the
  // shopper typed themselves are kept; only empty or previously auto-filled
  // fields are replaced. Both fields stay editable.
  const [pinNote, setPinNote] = useState(null); // { tone: "ok" | "warn", text }
  const filled = useRef({ city: "", state: "" });
  const latest = useRef(form);
  latest.current = form;

  useEffect(() => {
    const pin = String(form.postalCode || "").trim();
    if (!PIN_RE.test(pin)) {
      setPinNote(null);
      return undefined;
    }
    let cancelled = false;
    const apply = (hit) => {
      if (cancelled) return;
      if (!hit) {
        setPinNote({ tone: "warn", text: "We couldn't find this PIN code. Please check it, or fill in City and State yourself." });
        return;
      }
      for (const field of ["city", "state"]) {
        const current = String(latest.current[field] || "").trim();
        if ((!current || current === filled.current[field]) && hit[field]) {
          filled.current[field] = hit[field];
          if (current !== hit[field]) onChange(field, hit[field]);
        }
      }
      setPinNote({ tone: "ok", text: `${hit.city}, ${hit.state}` });
    };
    if (pinCache.has(pin)) {
      apply(pinCache.get(pin));
      return () => {
        cancelled = true;
      };
    }
    setPinNote({ tone: "ok", text: "Looking up PIN code..." });
    api
      .get(`/pincodes/${pin}`, { auth: false })
      .then((res) => {
        pinCache.set(pin, res.data);
        apply(res.data);
      })
      .catch((err) => {
        if (err?.status === 404) pinCache.set(pin, null);
        if (err?.status === 404 || err?.status === 422) apply(null);
        else if (!cancelled) setPinNote(null); // offline or rate-limited: just let them type
      });
    return () => {
      cancelled = true;
    };
    // onChange is a new function on every render of the parent; the PIN is what matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.postalCode]);

  function update(field) {
    return (e) => {
      const value = field === "isDefault" ? e.target.checked : e.target.value;
      onChange(field, value);
    };
  }

  return (
    <div className="space-y-4">
      <TextField id="addr-label" label="Label" placeholder="Home, Work..." value={form.label} onChange={update("label")} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField id="addr-fullName" label="Full name" required value={form.fullName} onChange={update("fullName")} error={fieldErrors.fullName} />
        <TextField id="addr-phone" label="Phone" type="tel" required value={form.phone} onChange={update("phone")} error={fieldErrors.phone} />
      </div>
      <TextField id="addr-line1" label="Address line 1" required value={form.line1} onChange={update("line1")} error={fieldErrors.line1} />
      <TextField id="addr-line2" label="Address line 2 (optional)" value={form.line2} onChange={update("line2")} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <TextField
            id="addr-postalCode"
            label="PIN code"
            required
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            placeholder="6 digits"
            value={form.postalCode}
            onChange={(e) => onChange("postalCode", e.target.value.replace(/\D/g, "").slice(0, 6))}
            error={fieldErrors.postalCode}
          />
          {pinNote && !fieldErrors.postalCode && (
            <p
              className={`mt-1.5 text-body-sm ${pinNote.tone === "warn" ? "text-amber-700" : "text-text-muted"}`}
              role="status"
              aria-live="polite"
            >
              {pinNote.text}
            </p>
          )}
        </div>
        <TextField id="addr-city" label="City" required autoComplete="address-level2" value={form.city} onChange={update("city")} error={fieldErrors.city} />
        <TextField id="addr-state" label="State" required autoComplete="address-level1" value={form.state} onChange={update("state")} error={fieldErrors.state} />
      </div>
      <TextField id="addr-country" label="Country" value={form.country} onChange={update("country")} />

      {showDefaultCheckbox && (
        <label className="flex items-center gap-2.5 text-sm text-neutral-700">
          <input
            type="checkbox"
            checked={form.isDefault}
            onChange={update("isDefault")}
            className="h-4 w-4 rounded border-neutral-300 text-brand-500 focus:ring-brand-500"
          />
          Set as default address
        </label>
      )}
    </div>
  );
}
