/**
 * Delivery charge helpers. Rules are price bands sorted by minAmount, e.g.
 * [{ minAmount: 0, fee: 79 }, { minAmount: 999, fee: 0 }]. The band with the
 * highest minAmount the order reaches applies (same logic as the server).
 */
const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

export function deliveryFeeFor(amount, rules) {
  let fee = rules[0]?.fee ?? 0;
  for (const r of rules) if (amount >= r.minAmount) fee = r.fee;
  return fee;
}

/** Order amount from which delivery is free (and stays free), or null if never free. */
export function freeDeliveryFrom(rules) {
  const last = rules[rules.length - 1];
  if (!last || last.fee !== 0) return null;
  let from = last.minAmount;
  for (let i = rules.length - 2; i >= 0 && rules[i].fee === 0; i--) from = rules[i].minAmount;
  return from;
}

/** Plain-English lines for policy pages, e.g. "Orders below ₹999: ₹79". */
export function describeDeliveryRules(rules) {
  return rules.map((r, i) => {
    const next = rules[i + 1];
    const range = next
      ? r.minAmount === 0
        ? `Orders below ${inr(next.minAmount)}`
        : `Orders from ${inr(r.minAmount)} to ${inr(next.minAmount - 1)}`
      : r.minAmount === 0
        ? "All orders"
        : `Orders of ${inr(r.minAmount)} and above`;
    return { range, fee: r.fee === 0 ? "Free" : inr(r.fee), free: r.fee === 0 };
  });
}

/** One short line, e.g. "Free from ₹999, otherwise ₹79". */
export function deliverySummary(rules) {
  const free = freeDeliveryFrom(rules);
  const paid = rules.filter((r) => r.fee > 0).map((r) => r.fee);
  if (!paid.length) return "Free delivery on every order";
  const low = Math.min(...paid);
  const high = Math.max(...paid);
  const charge = low === high ? inr(low) : `${inr(low)} to ${inr(high)}`;
  return free == null ? `Delivery ${charge}` : `Free from ${inr(free)}, otherwise ${charge}`;
}

export { inr as formatRupees };
