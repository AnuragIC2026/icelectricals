import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import { POLICY } from "../config/legal.js";

/**
 * Delivery charges by order amount, as set in Admin → Delivery. Loaded once
 * per visit and shared by every page; until it loads (or if it can't), the
 * defaults from config/legal.js are used so prices never show blank.
 */
export const DEFAULT_RULES = [
  { minAmount: 0, fee: POLICY.deliveryFee },
  { minAmount: POLICY.freeDeliveryAbove, fee: 0 },
];

let cached = null;
let pending = null;
const listeners = new Set();

function load() {
  if (cached || pending) return pending;
  pending = api
    .get("/settings/delivery", { auth: false })
    .then((res) => {
      if (Array.isArray(res.data?.rules) && res.data.rules.length) cached = res.data.rules;
    })
    .catch(() => {})
    .finally(() => {
      pending = null;
      listeners.forEach((fn) => fn());
    });
  return pending;
}

/** Call after the admin saves new rules, so this tab shows them at once. */
export function setDeliveryRulesCache(rules) {
  cached = rules;
  listeners.forEach((fn) => fn());
}

export function useDeliveryRules() {
  const [, rerender] = useState(0);
  useEffect(() => {
    const fn = () => rerender((n) => n + 1);
    listeners.add(fn);
    load();
    return () => listeners.delete(fn);
  }, []);
  return cached || DEFAULT_RULES;
}
