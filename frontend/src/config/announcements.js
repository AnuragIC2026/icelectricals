/**
 * Messages for the strip at the very top of every store page. They rotate
 * every few seconds (pause on hover). Edit, add or remove freely:
 *
 *   icon  – a Material Symbols name (https://fonts.google.com/icons)
 *   text  – keep it short: ~60 characters still fits one line on a phone
 *   link  – optional { label, to } — an in-site path like "/shop"
 *
 * Only advertise offers the store actually honours: the coupon code must
 * exist (admin → Coupons) and the free-delivery amount must match the
 * backend's FREE_SHIPPING_THRESHOLD (currently ₹999).
 */
export const ANNOUNCEMENTS = [
  {
    icon: "redeem",
    text: "₹100 off your first order above ₹1,500 — use code FIRST100",
    link: { label: "Shop now", to: "/shop" },
  },
  {
    icon: "stars",
    text: "Earn IC Points on every order — 1 point = ₹1 off your next one",
    link: { label: "How it works", to: "/account/points" },
  },
  {
    icon: "local_shipping",
    text: "Free delivery in Guwahati on orders above ₹999",
    link: { label: "Shop now", to: "/shop" },
  },
  {
    icon: "sell",
    text: "Use code IC10 for 10% off your order",
    link: { label: "Browse", to: "/shop" },
  },
  {
    icon: "handshake",
    text: "Contractors & architects: special prices on bulk orders",
    link: { label: "Get a quote", to: "/#order-form" },
  },
];

/** Seconds each message stays before the next one. */
export const ANNOUNCEMENT_INTERVAL = 5;
