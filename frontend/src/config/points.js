/**
 * IC Points defaults for the storefront. The backend's src/config/points.js
 * is the source of truth and the wallet page shows the rules it returns;
 * these values are used before that loads (checkout, order pages).
 */
export const POINTS_NAME = "IC Points";
export const POINTS_RULES = {
  rupeesPerPoint: 118, // 1 point per ₹118 paid (₹100 + 18% GST), excluding delivery
  pointValue: 1, // 1 point = ₹1
  minRedeem: 10,
  redeemStep: 10,
};

/** Most points usable on an order — mirrors the backend (never the whole bill). */
export function maxRedeemable(payable, balance, rules = POINTS_RULES) {
  const byOrder = Math.floor((payable - 1) / rules.redeemStep) * rules.redeemStep;
  const byBalance = Math.floor(balance / rules.redeemStep) * rules.redeemStep;
  return Math.max(0, Math.min(byOrder, byBalance));
}

export function pointsFor(amountPaidExclDelivery, rules = POINTS_RULES) {
  return Math.max(0, Math.floor(amountPaidExclDelivery / rules.rupeesPerPoint));
}
