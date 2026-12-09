/**
 * First-order offer shown in the popup, top bar, cart and checkout.
 * Must match the coupon in Admin → Coupons (code, ₹ off, minimum order,
 * "First order only" ticked). The backend is what actually enforces it —
 * this file only controls what customers are told.
 */
export const FIRST_ORDER_OFFER = {
  enabled: true,
  code: "FIRST100",
  discount: 100,
  minOrder: 1500,
};
