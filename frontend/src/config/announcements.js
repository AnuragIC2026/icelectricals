/**
 * Messages for the strip at the very top of every store page. They rotate
 * every few seconds (pause on hover). Edit, add or remove freely:
 *
 *   icon  – a Material Symbols name (https://fonts.google.com/icons)
 *   text  – keep it short (~45 characters fits a phone). Wrap words in
 *           **double stars** to make them stand out.
 *   short – optional shorter text for phones (~28 characters)
 *   code  – optional coupon code, shown as a highlighted tag
 *   link  – optional { label, short?, to } — an in-site path like "/shop"
 *
 * Only advertise offers the store actually honours: the coupon code must
 * exist (admin → Coupons). {FREE_FROM} is filled in from Admin → Delivery
 * (the amount from which delivery is free); that message hides itself if
 * delivery is never free.
 */
export const ANNOUNCEMENTS = [
  {
    icon: "redeem",
    text: "**₹100 OFF** your first order above ₹1,500",
    short: "**₹100 OFF** first order",
    code: "FIRST100",
    link: { label: "Shop now", short: "Shop", to: "/shop" },
  },
  {
    icon: "stars",
    text: "Earn **IC Points** on every order — 1 point = ₹1 off",
    short: "Earn **IC Points** on orders",
    link: { label: "How it works", short: "See", to: "/account/points" },
  },
  {
    icon: "local_shipping",
    text: "**FREE delivery** in Guwahati on orders from {FREE_FROM}",
    short: "**FREE delivery** from {FREE_FROM}",
    link: { label: "Shop now", short: "Shop", to: "/shop" },
  },
  {
    icon: "sell",
    text: "Extra **10% OFF** your order",
    short: "Extra **10% OFF**",
    code: "IC10",
    link: { label: "Browse", to: "/shop" },
  },
  {
    icon: "handshake",
    text: "Contractors & architects: **special bulk prices**",
    short: "**Bulk prices** for contractors",
    link: { label: "Get a quote", short: "Quote", to: "/#order-form" },
  },
];

/** Seconds each message stays before the next one. */
export const ANNOUNCEMENT_INTERVAL = 5;
