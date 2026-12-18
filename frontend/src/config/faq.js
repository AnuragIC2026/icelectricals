import { POLICY } from "./legal.js";
import { DEFAULT_RULES } from "../hooks/useDeliveryRules.js";
import { describeDeliveryRules } from "../utils/delivery.js";
import { CONTACT } from "./contact.js";
import { FIRST_ORDER_OFFER } from "./offers.js";
import { POINTS_NAME, POINTS_RULES } from "./points.js";

const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

/**
 * FAQ content — plain text (also used for Google's FAQ structured data).
 * Every answer comes from the store's real settings, so if a policy changes
 * in config/legal.js, offers.js or points.js, the FAQ follows.
 */
/** FAQ groups; delivery answers use the live charges from Admin → Delivery. */
export function faqGroups(deliveryRules = DEFAULT_RULES) {
  return [
  {
    title: "Orders & delivery",
    items: [
      {
        q: "Do you deliver across Guwahati?",
        a: `Yes. We deliver to homes and businesses anywhere in ${POLICY.deliveryArea}, usually within ${POLICY.deliveryTime} of order confirmation. We don't deliver outside ${POLICY.deliveryArea} yet.`,
      },
      {
        q: "How much is delivery?",
        a: `${describeDeliveryRules(deliveryRules).map((r) => `${r.range}: ${r.free ? "free" : r.fee}`).join(". ")}. Order amounts are after any coupon discount, and the exact charge is shown at checkout.`,
      },
      {
        q: "Can I cancel my order?",
        a: `Yes, any time before it is dispatched — from My Account → Orders, or by calling us. Prepaid orders are refunded in ${POLICY.refundDays}.`,
      },
      {
        q: "Can I order in bulk for a project, office or apartment?",
        a: "Yes. Send us an enquiry with the products and quantities (choose \"Bulk / project order\") and we'll call you back with a quote.",
      },
    ],
  },
  {
    title: "Payments, offers & GST",
    items: [
      {
        q: "How can I pay?",
        a: "You can pay online with UPI, cards, net banking or wallets through Razorpay. Cash on delivery is available on eligible orders.",
      },
      {
        q: "Is there a first-order discount?",
        a: `Yes — ${inr(FIRST_ORDER_OFFER.discount)} off your first order above ${inr(FIRST_ORDER_OFFER.minOrder)} with code ${FIRST_ORDER_OFFER.code}.`,
      },
      {
        q: "Can I get a GST invoice?",
        a: "Yes. Tick \"I need a GST invoice\" at checkout and enter your GSTIN and business name. The invoice will be issued in that name.",
      },
      {
        q: `What are ${POINTS_NAME}?`,
        a: `You earn 1 point for every ${inr(POINTS_RULES.rupeesPerPoint)} you pay (₹100 + GST), credited when the order is delivered. Each point is worth ₹${POINTS_RULES.pointValue}. You need at least ${POINTS_RULES.minRedeem} points to use them, in multiples of ${POINTS_RULES.redeemStep}, on your next order.`,
      },
    ],
  },
  {
    title: "Returns & warranty",
    items: [
      {
        q: "What is your return policy?",
        a: `You can return most products within ${POLICY.returnDays} days of delivery if they are unused and in the original packaging. Report damaged or wrong items within ${POLICY.reportDamageHours} hours of delivery. Refunds are made in ${POLICY.refundDays}.`,
      },
      {
        q: "Are the products genuine and under warranty?",
        a: "Yes. We sell genuine branded products, and each carries its manufacturer's warranty. Keep your invoice — we'll help you register and follow up a warranty claim.",
      },
      {
        q: "Do you install fans, geysers and lights?",
        a: "Ask us when you order or send an enquiry (choose \"Installation & warranty help\"). We'll tell you whether installation is available for your product and location.",
      },
    ],
  },
  {
    title: "Products",
    items: [
      {
        q: "Which brands do you sell?",
        a: "We are a multi-brand store. We sell Crompton and other leading brands — BLDC and ceiling fans, water heaters, LED lights, air coolers and kitchen appliances.",
      },
      {
        q: "Why choose a BLDC fan?",
        a: "BLDC (brushless DC) fans use far less electricity than regular ceiling fans for the same airflow, run quietly and usually come with a remote. They cost more upfront but save on your electricity bill over time.",
      },
      {
        q: "I can't find a product. Can you get it?",
        a: `Very likely. Call us on ${CONTACT.phoneDisplay} or send an enquiry with the brand and model, and we'll check availability for you.`,
      },
    ],
  },
];
}
