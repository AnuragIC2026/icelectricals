import { createRazorpayOrder, syncRazorpayPayment, verifyRazorpayPayment } from "../services/paymentApi.js";

const SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

let scriptPromise = null;

/** Injects Razorpay's Checkout script exactly once per page load, however
 *  many times payWithRazorpay() is called (e.g. a failed attempt retried). */
function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.onload = () => resolve(true);
    script.onerror = () => {
      scriptPromise = null; // allow a later retry to try loading again
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return scriptPromise;
}

/**
 * Opens Razorpay's Checkout window for an existing online order and reports
 * exactly one outcome. Used for the first payment from Checkout and for
 * "Complete Payment" retries: the backend reuses the same order (and the same
 * Razorpay order), so retrying never creates a duplicate.
 *
 * The order only counts as paid after the backend has verified Razorpay's
 * signature (onPaid). Everything else ends in onNotPaid, after the backend
 * has checked the order with Razorpay itself.
 *
 * @param {object} order - the local order (needs id)
 * @param {object} [prefill] - { name, email, contact }
 * @param {object} handlers
 * @param {(order: object) => void} handlers.onPaid - verified; the updated order
 * @param {(result: { outcome: "cancelled" | "failed" | "error", reason: string, order: object | null }) => void} handlers.onNotPaid
 */
export async function payWithRazorpay(order, prefill, { onPaid, onNotPaid }) {
  // Ask the server what really happened, then report. If even that fails,
  // report what the browser saw; the order page re-checks when it loads.
  const finish = async (outcome, reason) => {
    try {
      const result = await syncRazorpayPayment(order.id, outcome === "error" ? undefined : outcome);
      if (result.outcome === "paid") return onPaid(result.order);
      const finalOutcome = result.outcome === "failed" ? "failed" : outcome;
      return onNotPaid({ outcome: finalOutcome, reason: result.reason || reason, order: result.order });
    } catch {
      return onNotPaid({ outcome, reason, order: null });
    }
  };

  const loaded = await loadRazorpayScript();
  if (!loaded) {
    return onNotPaid({
      outcome: "error",
      reason: "Couldn't load the payment window. Check your internet connection and try again.",
      order: null,
    });
  }

  let providerOrder;
  try {
    providerOrder = await createRazorpayOrder(order.id);
  } catch (err) {
    // 409: Razorpay says this order was already paid (e.g. in another tab).
    if (err?.status === 409 && err.payload?.data?.order) return onPaid(err.payload.data.order);
    return onNotPaid({ outcome: "error", reason: err.message || "Couldn't start the payment. Please try again.", order: null });
  }

  let lastFailure = null; // Razorpay keeps its window open after a failed attempt, so the shopper can try again there
  let settled = false;
  const settle = (fn) => {
    if (settled) return;
    settled = true;
    fn();
  };

  const rzp = new window.Razorpay({
    key: providerOrder.keyId,
    amount: providerOrder.amount,
    currency: providerOrder.currency,
    order_id: providerOrder.razorpayOrderId,
    name: "IC Electricals",
    description: `Order ${providerOrder.orderNumber}`,
    prefill: {
      name: prefill?.name || "",
      email: prefill?.email || "",
      contact: prefill?.contact || "",
    },
    theme: { color: "#005cba" },
    retry: { enabled: true },
    handler: (response) =>
      settle(async () => {
        try {
          const updatedOrder = await verifyRazorpayPayment({
            orderId: order.id,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
          onPaid(updatedOrder);
        } catch (err) {
          // Verification didn't go through (network, or a bad signature):
          // let the server check with Razorpay before saying anything.
          finish("error", err.message || "We couldn't confirm this payment yet.");
        }
      }),
    modal: {
      ondismiss: () =>
        settle(() =>
          lastFailure
            ? finish("failed", lastFailure)
            : finish("cancelled", "You closed the payment window before paying.")
        ),
    },
  });

  rzp.on("payment.failed", (response) => {
    lastFailure = response?.error?.description || "Your payment didn't go through.";
  });

  rzp.open();
}
