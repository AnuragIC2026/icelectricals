import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { POINTS_NAME, POINTS_RULES } from "../config/points.js";

/** The logged-in customer's IC Points: { balance, rules, history, loading, reload }. */
export function usePointsWallet() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [data, setData] = useState({ balance: 0, rules: { name: POINTS_NAME, ...POINTS_RULES }, history: [] });
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    if (!isAuthenticated || isAdmin) {
      setLoading(false);
      return Promise.resolve();
    }
    setLoading(true);
    return api
      .get("/customers/me/points")
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isAuthenticated, isAdmin]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...data, loading, reload };
}
