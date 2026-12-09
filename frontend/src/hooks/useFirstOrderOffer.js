import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { FIRST_ORDER_OFFER } from "../config/offers.js";

/**
 * Whether the first-order offer applies to the current visitor.
 *   true  – logged out (could be a new customer) or a customer with no order yet
 *   false – offer disabled, admin, or a customer who has already ordered
 *   null  – still checking
 * Asks the backend (the same check it applies at checkout) rather than
 * guessing from the order list.
 */
export function useFirstOrderOffer() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const [eligible, setEligible] = useState(null);

  useEffect(() => {
    if (!FIRST_ORDER_OFFER.enabled) return setEligible(false);
    if (loading) return undefined;
    if (isAdmin) return setEligible(false);
    if (!isAuthenticated) return setEligible(true);
    let cancelled = false;
    api
      .get(`/coupons/validate?code=${FIRST_ORDER_OFFER.code}&subtotal=${FIRST_ORDER_OFFER.minOrder}`)
      .then(() => !cancelled && setEligible(true))
      .catch(() => !cancelled && setEligible(false));
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, isAdmin, loading]);

  return { offer: FIRST_ORDER_OFFER, eligible };
}
