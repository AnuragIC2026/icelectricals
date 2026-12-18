import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { api } from "../services/api.js";
import { syncRazorpayPayment } from "../services/paymentApi.js";
import OrderStatusBadge from "../components/orders/OrderStatusBadge.jsx";
import OrderItemsList from "../components/orders/OrderItemsList.jsx";
import OrderTotals from "../components/orders/OrderTotals.jsx";
import RazorpayPayButton, { isAwaitingOnlinePayment } from "../components/orders/RazorpayPayButton.jsx";
import Button from "../components/ui/Button.jsx";
import Icon from "../components/ui/Icon.jsx";
import { useSeo } from "../seo/Seo.jsx";
import { privateMeta } from "../seo/meta.js";
import { POINTS_NAME, pointsFor } from "../config/points.js";

/**
 * What to show for an order:
 * - "placed": COD, or an online order whose payment the server has verified
 * - "failed" / "cancelled" / "pending": an online order that isn't paid yet
 * - "closed": cancelled or refunded by the store
 */
function viewFor(order, attempt) {
  if (["cancelled", "refunded"].includes(order.status)) return "closed";
  if (order.payment?.provider !== "razorpay" || order.payment_status === "paid" || order.payment?.status === "succeeded") {
    return "placed";
  }
  if (order.status === "payment_failed" || order.payment_status === "failed" || attempt === "failed") return "failed";
  if (attempt === "cancelled") return "cancelled";
  return "pending";
}

const HEADINGS = {
  failed: { title: "Payment failed", icon: "circleX", tone: "bg-rose-50 text-rose-500" },
  cancelled: { title: "Payment cancelled", icon: "circleExclamation", tone: "bg-amber-50 text-amber-500" },
  pending: { title: "Payment pending", icon: "circleExclamation", tone: "bg-amber-50 text-amber-500" },
  closed: { title: "Order cancelled", icon: "circleX", tone: "bg-neutral-100 text-neutral-500" },
};

export default function OrderSuccess() {
  const { orderId } = useParams();
  const location = useLocation();
  // What happened in the payment window just now (set by Checkout).
  const attempt = location.state?.payment || null;
  const attemptReason = location.state?.reason || "";
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const view = order ? viewFor(order, attempt) : "placed";
  useSeo(privateMeta(view === "placed" ? "Order Placed" : HEADINGS[view].title, "/order-success"));

  useEffect(() => {
    let cancelled = false;
    api
      .get(`/orders/${orderId}`)
      .then(async (res) => {
        let latest = res.data;
        // Opened later (no fresh result from Checkout): ask the server to check
        // with Razorpay, in case it was paid after the window closed.
        if (!attempt && isAwaitingOnlinePayment(latest)) {
          try {
            latest = (await syncRazorpayPayment(latest.id)).order || latest;
          } catch {
            // keep what we have; the page still offers Complete Payment
          }
        }
        if (!cancelled) setOrder(latest);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Couldn't load your order.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Icon name="spinner" className="animate-spin text-[28px] text-neutral-300" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-[1360px] px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-2xl font-bold text-neutral-900">Order not found</h1>
        <p className="mt-2 text-sm text-neutral-500">
          {error || "We couldn't find that order."}
        </p>
        <Button to="/account/orders" variant="secondary" className="mt-6">
          View Your Orders
        </Button>
      </div>
    );
  }

  // The reason from Checkout only applies while the page still shows that result
  // (a retry made on this page shows its own message under the button).
  const reason = view === attempt ? attemptReason : "";
  const heading = HEADINGS[view];

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      {view === "placed" ? (
        <div className="text-center">
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-500">
            <Icon name="check" />
          </span>
          <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
            Order placed!
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            {order.payment?.provider === "razorpay"
              ? "Payment received. Thanks, we'll get your order on its way soon."
              : "Thanks, we've received your order and will get it on its way soon. Please pay in cash on delivery."}
          </p>
        </div>
      ) : (
        <div className="text-center" data-payment-view={view}>
          <span className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full text-2xl ${heading.tone}`}>
            <Icon name={heading.icon} />
          </span>
          <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900">{heading.title}</h1>
          {view === "closed" ? (
            <p className="mt-2 text-sm text-neutral-500">This order was cancelled, so no payment is needed.</p>
          ) : (
            <>
              <p className="mx-auto mt-2 max-w-md text-sm text-neutral-500">
                {view === "cancelled"
                  ? "You closed the payment window, so nothing was charged. "
                  : view === "failed"
                    ? "Your payment didn't go through. "
                    : "We haven't received payment for this order yet. "}
                Your order is saved but <strong className="text-neutral-700">not confirmed</strong>. Complete the payment to confirm it.
              </p>
              {reason && view !== "cancelled" && <p className="mt-2 text-sm font-medium text-rose-600">{reason}</p>}
              {view === "failed" && (
                <p className="mx-auto mt-2 max-w-md text-xs text-neutral-400">
                  If any money was deducted, it is returned to your account automatically, usually within 5 to 7 working days.
                </p>
              )}
              <RazorpayPayButton
                order={order}
                compact
                className="mt-6"
                onUpdate={setOrder}
              />
            </>
          )}
        </div>
      )}

      <div className="mt-8 rounded-2xl border border-neutral-200/70 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Order Number</p>
            <p className="text-lg font-bold text-neutral-900">{order.order_number}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="mt-4 border-t border-neutral-100 pt-4 text-sm text-neutral-600">
          <p className="font-semibold text-neutral-900">Shipping to</p>
          <p className="mt-1">
            {order.shipping_name}
            <br />
            {order.shipping_line1}, {order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}
          </p>
        </div>

        {order.gstin && (
          <div className="mt-4 border-t border-neutral-100 pt-4 text-sm text-neutral-600">
            <p className="font-semibold text-neutral-900">GST invoice requested</p>
            <p className="mt-1">
              {order.gst_business_name}
              <br />
              GSTIN: <span className="font-mono">{order.gstin}</span>
            </p>
          </div>
        )}

        {view === "placed" && pointsFor(Number(order.total) - Number(order.shipping_fee)) > 0 && (
          <p className="mt-4 flex items-center gap-1.5 border-t border-neutral-100 pt-4 text-sm text-neutral-600">
            <Icon name="points" className="shrink-0 text-[16px] text-amber-500" />
            <span>
              You&apos;ll earn <strong>{pointsFor(Number(order.total) - Number(order.shipping_fee))} {POINTS_NAME}</strong> when this order is delivered.
            </span>
          </p>
        )}
      </div>

      <div className="mt-6">
        <OrderItemsList items={order.items} />
      </div>

      <div className="mt-6 rounded-2xl border border-neutral-200/70 bg-white p-5 sm:p-6">
        <OrderTotals
          subtotal={order.subtotal}
          discount={order.discount}
          shipping={order.shipping_fee}
          pointsRedeemed={Number(order.points_redeemed) || 0}
          total={order.total}
        />
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button to={`/account/orders/${order.id}`} variant="primary">
          View Order Details
        </Button>
        <Button to="/shop" variant="secondary">
          Continue Shopping
        </Button>
      </div>
    </div>
  );
}
