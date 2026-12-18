import { useEffect, useState } from "react";
import { api } from "../../services/api.js";
import { setDeliveryRulesCache } from "../../hooks/useDeliveryRules.js";
import { deliveryFeeFor, describeDeliveryRules } from "../../utils/delivery.js";
import Button from "../../components/ui/Button.jsx";
import Icon from "../../components/ui/Icon.jsx";

const MAX_BANDS = 10;
const inputCls =
  "h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm text-neutral-900 focus:border-neutral-400 focus:outline-none";

/** Checks the bands the same way the server does; returns an error message or "". */
function problem(rules) {
  if (!rules.length) return "Add at least one delivery charge.";
  for (const r of rules) {
    if (r.minAmount === "" || r.fee === "") return "Fill in every amount and charge.";
    if (!Number.isInteger(Number(r.minAmount)) || Number(r.minAmount) < 0) return "Order amounts must be whole rupees, 0 or more.";
    if (!Number.isInteger(Number(r.fee)) || Number(r.fee) < 0 || Number(r.fee) > 5000) return "Charges must be whole rupees from 0 to 5000.";
  }
  const sorted = [...rules].sort((a, b) => Number(a.minAmount) - Number(b.minAmount));
  if (Number(sorted[0].minAmount) !== 0) return "The first band must start at ₹0, so every order has a charge.";
  const seen = new Set();
  for (const r of rules) {
    if (seen.has(Number(r.minAmount))) return `Two bands start at ₹${r.minAmount}.`;
    seen.add(Number(r.minAmount));
  }
  return "";
}

const clean = (rules) =>
  rules.map((r) => ({ minAmount: Number(r.minAmount), fee: Number(r.fee) })).sort((a, b) => a.minAmount - b.minAmount);

/** Admin → Delivery: delivery charge by order amount (after coupons). */
export default function AdminDelivery() {
  const [rules, setRules] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    api
      .get("/settings/delivery", { auth: false })
      .then((res) => setRules(res.data.rules.map((r) => ({ ...r }))))
      .catch((e) => setError(e.message || "Couldn't load delivery charges."));
  }, []);

  const update = (i, key, value) => {
    setNotice("");
    setRules((rs) => rs.map((r, j) => (j === i ? { ...r, [key]: value.replace(/[^\d]/g, "") } : r)));
  };
  const add = () => {
    const last = rules[rules.length - 1];
    setNotice("");
    setRules([...rules, { minAmount: String(Number(last?.minAmount || 0) + 500), fee: "0" }]);
  };
  const remove = (i) => {
    setNotice("");
    setRules(rules.filter((_, j) => j !== i));
  };

  const issue = rules ? problem(rules) : "";
  const preview = rules && !issue ? clean(rules) : null;

  async function save(e) {
    e.preventDefault();
    if (issue) return setError(issue);
    setSaving(true);
    setError("");
    try {
      const res = await api.put("/admin/settings/delivery", { rules: clean(rules) });
      setRules(res.data.rules.map((r) => ({ ...r })));
      setDeliveryRulesCache(res.data.rules);
      setNotice("Saved. The store, cart and checkout now use these charges.");
    } catch (err) {
      setError(err.message || "Couldn't save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <h2 className="font-display text-2xl font-bold text-neutral-900">Delivery charges</h2>
      <p className="mt-1 text-sm text-neutral-500">
        Set the delivery charge by order amount. The order amount is the cart total after any coupon discount. Each band
        applies from its amount up to the next band.
      </p>

      {error && (
        <div className="mt-5 flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          <Icon name="circleExclamation" className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}
      {notice && (
        <div className="mt-5 flex items-start gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700" role="status">
          <Icon name="check" className="mt-0.5 shrink-0" />
          {notice}
        </div>
      )}

      {!rules ? (
        !error && (
          <div className="flex justify-center py-16 text-neutral-400">
            <Icon name="spinner" className="animate-spin text-[28px]" />
          </div>
        )
      ) : (
        <form onSubmit={save} className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
          <div className="hidden grid-cols-[1fr_1fr_40px] gap-3 px-1 text-xs font-semibold uppercase tracking-wider text-neutral-400 sm:grid">
            <span>Order amount from (₹)</span>
            <span>Delivery charge (₹)</span>
            <span />
          </div>
          <div className="mt-2 space-y-3">
            {rules.map((r, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_40px] items-end gap-3">
                <label className="block">
                  <span className="mb-1 block text-xs text-neutral-500 sm:hidden">Order amount from (₹)</span>
                  <input
                    className={inputCls}
                    inputMode="numeric"
                    aria-label={`Band ${i + 1}: order amount from`}
                    value={r.minAmount}
                    onChange={(e) => update(i, "minAmount", e.target.value)}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs text-neutral-500 sm:hidden">Delivery charge (₹)</span>
                  <input
                    className={inputCls}
                    inputMode="numeric"
                    aria-label={`Band ${i + 1}: delivery charge`}
                    value={r.fee}
                    onChange={(e) => update(i, "fee", e.target.value)}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  disabled={rules.length === 1}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-neutral-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                  aria-label={`Remove band ${i + 1}`}
                >
                  <Icon name="trash" />
                </button>
              </div>
            ))}
          </div>
          {rules.length < MAX_BANDS && (
            <button type="button" onClick={add} className="mt-4 text-sm font-semibold text-brand-600 hover:underline">
              + Add a price band
            </button>
          )}
          <p className="mt-2 text-xs text-neutral-400">Enter 0 as the charge for free delivery.</p>

          {issue ? (
            <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{issue}</p>
          ) : (
            <div className="mt-5 rounded-xl bg-neutral-50 p-4 text-sm">
              <p className="font-semibold text-neutral-900">What shoppers will see</p>
              <ul className="mt-2 space-y-1 text-neutral-700">
                {describeDeliveryRules(preview).map((d) => (
                  <li key={d.range}>
                    {d.range}: <strong>{d.fee}</strong>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-neutral-500">
                Examples:{" "}
                {[499, 999, 1500, 5000]
                  .map((a) => `₹${a.toLocaleString("en-IN")} order → ${deliveryFeeFor(a, preview) ? `₹${deliveryFeeFor(a, preview)}` : "free"}`)
                  .join(" · ")}
              </p>
            </div>
          )}

          <Button type="submit" variant="primary" className="mt-5" disabled={saving || Boolean(issue)}>
            {saving ? "Saving..." : "Save delivery charges"}
          </Button>
        </form>
      )}
    </div>
  );
}
