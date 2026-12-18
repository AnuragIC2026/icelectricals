import { useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { payWithRazorpay } from "../../utils/razorpay.js";
import { formatPrice } from "../../utils/formatPrice.js";
import Button from "../ui/Button.jsx";
import Icon from "../ui/Icon.jsx";

/** True for an online (Razorpay) order whose payment hasn't been verified yet. */
export function isAwaitingOnlinePayment(order) {
  return (
    order?.payment?.provider === "razorpay" &&
    order.payment.status !== "succeeded" &&
    order.payment_status !== "paid" &&
    !["cancelled", "refunded"].includes(order.status)
  );
}

const FAILED_HELP =
  "If any money was deducted, it is returned to your account automatically, usually within 5 to 7 working days.";

/**
 * "Complete Payment" for an online order that isn't paid yet. Retries pay for
 * this same order (the backend never creates a second order). Renders nothing
 * for COD orders, paid orders and cancelled orders.
 *
 * @param {(order: object) => void} onUpdate - called with the order's latest state
 * @param {string} [lastOutcome] - "failed" | "cancelled" | "error", from the previous attempt
 * @param {string} [lastReason]
 * @param {boolean} [compact] - just the button (when the page already explains the status)
 */
export default function RazorpayPayButton({ order, onUpdate, lastOutcome, lastReason, compact = false, className = "" }) {
  const { user } = useAuth();
  const [paying, setPaying] = useState(false);
  const [attempt, setAttempt] = useState(null); // result of a retry made here

  if (!isAwaitingOnlinePayment(order)) return null;

  const outcome = attempt?.outcome || lastOutcome || (order.status === "payment_failed" ? "failed" : null);
  const reason = attempt ? attempt.reason : lastReason;

  function handlePay() {
    setPaying(true);
    setAttempt(null);
    payWithRazorpay(
      order,
      { name: user?.name, email: user?.email, contact: user?.phone },
      {
        onPaid: (updated) => {
          setPaying(false);
          onUpdate?.(updated);
        },
        onNotPaid: (result) => {
          setPaying(false);
          setAttempt(result);
          if (result.order) onUpdate?.(result.order);
        },
      }
    ).catch((err) => {
      setPaying(false);
      setAttempt({ outcome: "error", reason: err.message || "Something went wrong opening the payment window." });
    });
  }

  const button = (
    <Button variant="primary" size={compact ? "md" : "sm"} className={compact ? "w-full justify-center sm:w-auto" : "mt-4"} onClick={handlePay} disabled={paying}>
      {paying && <Icon name="spinner" className="animate-spin" />}
      {paying ? "Opening payment..." : `Complete Payment of ${formatPrice(Number(order.total))}`}
    </Button>
  );

  if (compact) {
    return (
      <div className={className}>
        {attempt && (
          <p className={`mb-3 text-sm ${attempt.outcome === "failed" || attempt.outcome === "error" ? "text-rose-600" : "text-amber-700"}`} role="alert">
            {attempt.outcome === "cancelled" ? "Payment cancelled. You can try again whenever you're ready." : attempt.reason || "Payment didn't go through."}
          </p>
        )}
        {button}
      </div>
    );
  }

  const failed = outcome === "failed";
  return (
    <div className={`rounded-2xl border p-5 sm:p-6 ${failed ? "border-rose-200 bg-rose-50" : "border-amber-200 bg-amber-50"} ${className}`}>
      <div className="flex items-start gap-3">
        <Icon name="circleExclamation" className={`mt-0.5 ${failed ? "text-rose-500" : "text-amber-500"}`} />
        <div className="flex-1">
          <p className="font-semibold text-neutral-900">
            {failed ? "Payment failed" : outcome === "cancelled" ? "Payment cancelled" : "Payment pending"}
          </p>
          <p className="mt-1 text-sm text-neutral-600">
            This order is saved but not confirmed. We&apos;ll confirm it once payment of{" "}
            {formatPrice(Number(order.total))} is received.
          </p>
          {reason && outcome !== "cancelled" && <p className="mt-2 text-sm text-rose-600">{reason}</p>}
          {failed && <p className="mt-2 text-xs text-neutral-500">{FAILED_HELP}</p>}
          {button}
        </div>
      </div>
    </div>
  );
}
