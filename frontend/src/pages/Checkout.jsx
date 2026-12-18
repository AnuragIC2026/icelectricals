import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api.js";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { payWithRazorpay } from "../utils/razorpay.js";
import { detailsToFieldErrors } from "../utils/formErrors.js";
import { formatPrice } from "../utils/formatPrice.js";
import AddressForm, { EMPTY_ADDRESS_FORM } from "../components/account/AddressForm.jsx";
import OrderTotals from "../components/orders/OrderTotals.jsx";
import Breadcrumbs from "../components/shop/Breadcrumbs.jsx";
import Button from "../components/ui/Button.jsx";
import Icon from "../components/ui/Icon.jsx";
import { useSeo } from "../seo/Seo.jsx";
import { privateMeta } from "../seo/meta.js";
import { useFirstOrderOffer } from "../hooks/useFirstOrderOffer.js";
import { isValidGstin, normalizeGstin } from "../utils/gstin.js";
import { usePointsWallet } from "../hooks/usePointsWallet.js";
import { POINTS_NAME, maxRedeemable, pointsFor } from "../config/points.js";
import { POLICY } from "../config/legal.js";
import { useDeliveryRules } from "../hooks/useDeliveryRules.js";
import { deliveryFeeFor, deliverySummary } from "../utils/delivery.js";

// Cash on Delivery on/off — set VITE_ENABLE_COD=false in .env.production and rebuild
// (and ENABLE_COD=false on the backend) to accept Razorpay payments only.
const COD_ENABLED = import.meta.env.VITE_ENABLE_COD !== "false";


function AddressOption({ address, selected, onSelect }) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition-colors ${
        selected ? "border-brand-500 bg-brand-50/40" : "border-neutral-200 hover:border-neutral-300"
      }`}
    >
      <input
        type="radio"
        checked={selected}
        onChange={onSelect}
        className="mt-1 h-4 w-4 shrink-0 text-brand-500 focus:ring-brand-500"
      />
      <span>
        <span className="flex items-center gap-2">
          <span className="font-semibold text-neutral-900">{address.full_name}</span>
          <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-600">
            {address.label}
          </span>
        </span>
        <span className="mt-1 block text-neutral-500">
          {address.line1}
          {address.line2 ? `, ${address.line2}` : ""}, {address.city}, {address.state} {address.postal_code}
        </span>
        <span className="mt-1 block text-neutral-500">{address.phone}</span>
      </span>
    </label>
  );
}

function Card({ title, children }) {
  return (
    <div className="rounded-2xl border border-neutral-200/70 bg-white p-5 sm:p-6">
      <h2 className="font-display text-lg font-bold text-neutral-900">{title}</h2>
      <div className="mt-4">{children}</div>
    </div>
  );
}

export default function Checkout() {
  const deliveryRules = useDeliveryRules();
  useSeo(privateMeta("Checkout", "/checkout"));
  const navigate = useNavigate();
  const { items, subtotal, itemCount, cartLoading, clearCart } = useCart();
  const { user } = useAuth();

  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [selectedShippingId, setSelectedShippingId] = useState(null);

  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
  const [selectedBillingId, setSelectedBillingId] = useState(null);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS_FORM);
  const [addressFormErrors, setAddressFormErrors] = useState({});
  const [addressFormError, setAddressFormError] = useState("");
  const [savingAddress, setSavingAddress] = useState(false);

  const [paymentProvider, setPaymentProvider] = useState("razorpay");
  const [notes, setNotes] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discount }
  const [couponError, setCouponError] = useState("");
  const [couponChecking, setCouponChecking] = useState(false);

  // Optional GST invoice (B2B)
  const [wantsGst, setWantsGst] = useState(false);
  const [gstin, setGstin] = useState("");
  const [gstBusinessName, setGstBusinessName] = useState("");
  const [gstTouched, setGstTouched] = useState(false);
  const gstinValid = isValidGstin(gstin);

  const { offer: firstOrder, eligible: firstOrderEligible } = useFirstOrderOffer();

  // IC Points as part-payment
  const { balance: pointsBalance, rules: pointsRules, loading: pointsLoading } = usePointsWallet();
  const [pointsToUse, setPointsToUse] = useState(0);

  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState("");

  // Nothing to check out — send them back rather than showing an empty form.
  // Guarded by cartLoading so a logged-in user's still-loading server cart
  // doesn't cause a false "empty cart" bounce on a fresh page load.
  // Not after an order was just placed: placing it empties the cart, and the
  // shopper must go to the order page, not bounce to an empty cart.
  const orderPlacedRef = useRef(false);
  useEffect(() => {
    if (!cartLoading && items.length === 0 && !orderPlacedRef.current) {
      navigate("/cart", { replace: true });
    }
  }, [cartLoading, items.length, navigate]);

  async function loadAddresses() {
    setAddressesLoading(true);
    try {
      const res = await api.get("/customers/me/addresses");
      setAddresses(res.data);
      const defaultAddress = res.data.find((a) => a.is_default) || res.data[0];
      if (defaultAddress) {
        setSelectedShippingId(defaultAddress.id);
      } else {
        setShowAddressForm(true);
      }
    } catch {
      // Leave addresses empty — the inline "add address" form still lets
      // the person proceed even if the list fetch failed.
      setShowAddressForm(true);
    } finally {
      setAddressesLoading(false);
    }
  }

  useEffect(() => {
    loadAddresses();
  }, []);

  async function handleSaveAddress(event) {
    event.preventDefault();
    setSavingAddress(true);
    setAddressFormError("");
    setAddressFormErrors({});
    try {
      const res = await api.post("/customers/me/addresses", addressForm);
      setAddresses((current) => [...current, res.data]);
      setSelectedShippingId(res.data.id);
      setShowAddressForm(false);
      setAddressForm(EMPTY_ADDRESS_FORM);
    } catch (err) {
      if (err.status === 422) {
        setAddressFormErrors(detailsToFieldErrors(err.details));
      } else {
        setAddressFormError(err.message || "Couldn't save this address. Please try again.");
      }
    } finally {
      setSavingAddress(false);
    }
  }

  async function handleApplyCoupon(event) {
    event.preventDefault();
    await applyCouponCode(couponInput.trim());
  }

  async function applyCouponCode(code) {
    if (!code) return;

    setCouponChecking(true);
    setCouponError("");
    try {
      const res = await api.get(
        `/coupons/validate?code=${encodeURIComponent(code)}&subtotal=${subtotal}`
      );
      setAppliedCoupon({ code: res.data.code, discount: res.data.discount });
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.message || "That coupon code isn't valid.");
    } finally {
      setCouponChecking(false);
    }
  }

  const discount = appliedCoupon?.discount || 0;
  // Delivery charge from Admin -> Delivery (the server applies the same rule).
  const shippingFee = deliveryFeeFor(subtotal - discount, deliveryRules);
  // We deliver only in Guwahati: flag addresses that don't look like it (PIN 7810xx or city "Guwahati").
  const shippingAddress = addresses.find((a) => a.id === selectedShippingId);
  const outsideDeliveryArea =
    shippingAddress &&
    !/guwahati/i.test(`${shippingAddress.city} ${shippingAddress.line1} ${shippingAddress.line2 || ""}`) &&
    !String(shippingAddress.postal_code || "").startsWith("7810");

  const payableBeforePoints = subtotal - discount + shippingFee;
  const maxPoints = maxRedeemable(payableBeforePoints, pointsBalance, pointsRules);
  const pointsUsed = Math.min(pointsToUse, maxPoints);
  const total = payableBeforePoints - pointsUsed * pointsRules.pointValue;
  const pointsToEarn = pointsFor(total - shippingFee, pointsRules);

  async function handlePlaceOrder() {
    if (!selectedShippingId) {
      setPlaceError("Please select or add a shipping address.");
      return;
    }
    if (!billingSameAsShipping && !selectedBillingId) {
      setPlaceError("Please select a billing address.");
      return;
    }
    if (wantsGst) {
      setGstTouched(true);
      if (!gstinValid) {
        setPlaceError("Please enter a valid GSTIN, or untick the GST invoice option.");
        return;
      }
      if (!gstBusinessName.trim()) {
        setPlaceError("Please enter the business name registered for your GSTIN.");
        return;
      }
    }

    setPlacing(true);
    setPlaceError("");
    try {
      const res = await api.post("/orders", {
        shippingAddressId: selectedShippingId,
        billingAddressId: billingSameAsShipping ? undefined : selectedBillingId,
        couponCode: appliedCoupon ? appliedCoupon.code : undefined,
        paymentProvider,
        notes: notes.trim() || undefined,
        pointsToRedeem: pointsUsed || undefined,
        gstin: wantsGst ? normalizeGstin(gstin) : undefined,
        gstBusinessName: wantsGst ? gstBusinessName.trim() : undefined,
      });

      // The order is created either way at this point (payment_status is
      // 'pending' for both cod and razorpay) — the backend's transaction
      // already cleared the server-side cart, so sync the frontend's
      // cached state to match regardless of what happens with payment next.
      orderPlacedRef.current = true;
      await clearCart();

      if (paymentProvider === "razorpay") {
        // The order is saved as "Pending Payment" and only confirmed once the
        // backend has verified the payment. Whatever happens, the shopper
        // lands on the order page, which says "Order placed!" only when paid
        // and otherwise shows Payment failed / cancelled with "Complete Payment".
        const orderPage = `/order-success/${res.data.id}`;
        await payWithRazorpay(
          res.data,
          { name: user?.name, email: user?.email, contact: user?.phone },
          {
            onPaid: () => navigate(orderPage, { replace: true }),
            onNotPaid: ({ outcome, reason }) =>
              navigate(orderPage, { replace: true, state: { payment: outcome, reason } }),
          }
        ).catch(() => navigate(orderPage, { replace: true, state: { payment: "error" } }));
        return;
      }

      navigate(`/order-success/${res.data.id}`, { replace: true });
    } catch (err) {
      setPlaceError(err.message || "Couldn't place your order. Please try again.");
    } finally {
      setPlacing(false);
    }
  }

  if (cartLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Icon name="spinner" className="animate-spin text-[28px] text-neutral-300" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Cart", to: "/cart" }, { label: "Checkout" }]} />

      <h1 className="mb-8 font-display text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
        Checkout
      </h1>

      <div className="flex flex-col gap-8 lg:flex-row">
        <div className="min-w-0 flex-1 space-y-6">
          <Card title="Shipping Address">
            {addressesLoading ? (
              <p className="text-sm text-neutral-400">Loading addresses...</p>
            ) : (
              <div className="space-y-3">
                {addresses.map((address) => (
                  <AddressOption
                    key={address.id}
                    address={address}
                    selected={selectedShippingId === address.id}
                    onSelect={() => setSelectedShippingId(address.id)}
                  />
                ))}

                {!showAddressForm && (
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(true)}
                    className="flex items-center gap-2 text-sm font-semibold text-brand-600 hover:underline"
                  >
                    <Icon name="plus" className="text-[14px]" />
                    Add a new address
                  </button>
                )}

                {showAddressForm && (
                  <form
                    onSubmit={handleSaveAddress}
                    className="space-y-4 rounded-xl border border-neutral-200 p-4"
                  >
                    {addressFormError && (
                      <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        <Icon name="circleExclamation" className="mt-0.5 shrink-0" />
                        <span>{addressFormError}</span>
                      </div>
                    )}
                    <AddressForm
                      form={addressForm}
                      fieldErrors={addressFormErrors}
                      onChange={(field, value) => setAddressForm((f) => ({ ...f, [field]: value }))}
                    />
                    <div className="flex gap-3">
                      <Button type="submit" variant="primary" size="sm" disabled={savingAddress}>
                        {savingAddress && <Icon name="spinner" className="animate-spin" />}
                        {savingAddress ? "Saving..." : "Save & Use This Address"}
                      </Button>
                      {addresses.length > 0 && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => setShowAddressForm(false)}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </form>
                )}
              </div>
            )}
          </Card>

          {outsideDeliveryArea && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <Icon name="info" className="mt-0.5 shrink-0 text-[18px]" />
              <span>
                We currently deliver only within <strong>{POLICY.deliveryArea}</strong>. This address doesn&apos;t look
                like it&apos;s in {POLICY.deliveryArea} — orders outside the city are cancelled and fully refunded.
              </span>
            </div>
          )}

          <Card title="Billing Address">
            <label className="flex items-center gap-2.5 text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={billingSameAsShipping}
                onChange={(e) => setBillingSameAsShipping(e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-brand-500 focus:ring-brand-500"
              />
              Same as shipping address
            </label>

            {!billingSameAsShipping && (
              <div className="mt-4 space-y-3">
                {addresses.map((address) => (
                  <AddressOption
                    key={address.id}
                    address={address}
                    selected={selectedBillingId === address.id}
                    onSelect={() => setSelectedBillingId(address.id)}
                  />
                ))}
              </div>
            )}
          </Card>

          <Card title="GST Invoice (optional)">
            <label className="flex items-start gap-2.5 text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={wantsGst}
                onChange={(e) => setWantsGst(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-brand-500 focus:ring-brand-500"
              />
              <span>
                I need a GST invoice for my business
                <span className="mt-0.5 block text-xs text-neutral-500">
                  Claim input tax credit — IC Electricals will issue a GST invoice in your business name.
                </span>
              </span>
            </label>

            {wantsGst && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="gstin" className="mb-1.5 block text-xs font-semibold text-neutral-700">
                    GSTIN
                  </label>
                  <input
                    id="gstin"
                    value={gstin}
                    onChange={(e) => setGstin(normalizeGstin(e.target.value).slice(0, 15))}
                    onBlur={() => setGstTouched(true)}
                    placeholder="e.g. 18ABCDE1234F1Z5"
                    autoComplete="off"
                    spellCheck="false"
                    maxLength={15}
                    aria-invalid={gstTouched && !gstinValid}
                    className={`w-full rounded-xl border px-4 py-2.5 font-mono text-sm uppercase tracking-wider focus:outline-none ${
                      gstTouched && !gstinValid ? "border-rose-300 focus:border-rose-500" : "border-neutral-200 focus:border-brand-500"
                    }`}
                  />
                  {gstTouched && gstin && !gstinValid && (
                    <p className="mt-1 text-xs text-rose-600">This GSTIN doesn&apos;t look right — please check it.</p>
                  )}
                  {gstinValid && (
                    <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-emerald-600">
                      <Icon name="check" className="text-[14px]" /> Valid GSTIN
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="gst-business" className="mb-1.5 block text-xs font-semibold text-neutral-700">
                    Registered business name
                  </label>
                  <input
                    id="gst-business"
                    value={gstBusinessName}
                    onChange={(e) => setGstBusinessName(e.target.value)}
                    placeholder="As on your GST certificate"
                    maxLength={255}
                    className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <p className="text-xs text-neutral-500 sm:col-span-2">
                  The invoice uses your billing address above. Make sure it matches your GST registration.
                </p>
              </div>
            )}
          </Card>

          <Card title="Delivery Method">
            <div className="flex items-start gap-3 text-sm">
              <Icon name="truck" className="mt-0.5 text-brand-500" />
              <div>
                <p className="font-semibold text-neutral-900">Standard Delivery</p>
                <p className="text-neutral-500">
                  {POLICY.deliveryTime} in {POLICY.deliveryArea} · {deliverySummary(deliveryRules)}
                </p>
              </div>
            </div>
          </Card>

          <Card title="Payment Method">
            <div className="space-y-3">
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm transition-colors ${
                  paymentProvider === "razorpay"
                    ? "border-brand-500 bg-brand-50/40"
                    : "border-neutral-200 hover:border-neutral-300"
                }`}
              >
                <input
                  type="radio"
                  checked={paymentProvider === "razorpay"}
                  onChange={() => setPaymentProvider("razorpay")}
                  className="h-4 w-4 text-brand-500 focus:ring-brand-500"
                />
                <span className="flex-1 font-semibold text-neutral-900">Card / UPI / Netbanking</span>
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-500">
                  via Razorpay
                </span>
              </label>
              {COD_ENABLED && (
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm transition-colors ${
                  paymentProvider === "cod"
                    ? "border-brand-500 bg-brand-50/40"
                    : "border-neutral-200 hover:border-neutral-300"
                }`}
              >
                <input
                  type="radio"
                  checked={paymentProvider === "cod"}
                  onChange={() => setPaymentProvider("cod")}
                  className="h-4 w-4 text-brand-500 focus:ring-brand-500"
                />
                <span className="font-semibold text-neutral-900">Cash on Delivery</span>
              </label>
              )}
              {paymentProvider === "razorpay" && (
                <p className="text-xs text-neutral-500">
                  You&apos;ll pay in a secure Razorpay window. Your order is confirmed only after the
                  payment succeeds. If it fails or you close the window, your order is saved and you can
                  pay again from the order page.
                </p>
              )}
            </div>
          </Card>

          <Card title="Order Notes (optional)">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Delivery instructions, landmark, etc."
              className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
            />
          </Card>
        </div>

        <div className="w-full shrink-0 lg:w-80">
          <div className="sticky top-40 rounded-2xl border border-neutral-200/70 bg-white p-5">
            <h2 className="font-display text-lg font-bold text-neutral-900">Order Summary</h2>
            <p className="mt-1 text-xs text-neutral-500">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </p>

            {firstOrderEligible && !appliedCoupon && (
              subtotal >= firstOrder.minOrder ? (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                  <p className="font-semibold">Your first order gets ₹{firstOrder.discount} off!</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCouponInput(firstOrder.code);
                      applyCouponCode(firstOrder.code);
                    }}
                    disabled={couponChecking}
                    className="mt-2 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    Apply {firstOrder.code}
                  </button>
                </div>
              ) : (
                <p className="mt-4 rounded-xl bg-neutral-50 p-3 text-xs text-neutral-600">
                  Add <strong>₹{(firstOrder.minOrder - subtotal).toLocaleString("en-IN")}</strong> more to get ₹
                  {firstOrder.discount} off your first order.
                </p>
              )
            )}

            <form onSubmit={handleApplyCoupon} className="mt-4 flex gap-2">
              <label htmlFor="checkout-coupon" className="sr-only">
                Coupon code
              </label>
              <input
                id="checkout-coupon"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Coupon code"
                className="w-full min-w-0 rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={couponChecking}
                className="shrink-0 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-700 hover:border-neutral-400 disabled:opacity-50"
              >
                {couponChecking ? "..." : "Apply"}
              </button>
            </form>
            {couponError && <p className="mt-2 text-xs text-rose-600">{couponError}</p>}
            {appliedCoupon && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                <Icon name="check" className="text-[14px]" />
                {appliedCoupon.code} applied
              </p>
            )}

            {!pointsLoading && pointsBalance > 0 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs text-neutral-700">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-semibold text-neutral-900">
                    <Icon name="wallet" className="text-[16px] text-amber-600" />
                    {POINTS_NAME}: {pointsBalance}
                  </span>
                  <span className="text-neutral-500">1 point = ₹{pointsRules.pointValue}</span>
                </div>
                {maxPoints >= pointsRules.minRedeem ? (
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPointsToUse(Math.max(0, pointsUsed - pointsRules.redeemStep))}
                      disabled={pointsUsed === 0}
                      aria-label="Use fewer points"
                      className="h-8 w-8 rounded-lg border border-neutral-300 bg-white text-base font-bold disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="min-w-[4.5rem] text-center text-sm font-bold text-neutral-900" aria-live="polite">
                      {pointsUsed} pts
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPointsToUse(Math.min(maxPoints, Math.max(pointsRules.minRedeem, pointsUsed + pointsRules.redeemStep)))
                      }
                      disabled={pointsUsed >= maxPoints}
                      aria-label="Use more points"
                      className="h-8 w-8 rounded-lg border border-neutral-300 bg-white text-base font-bold disabled:opacity-40"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => setPointsToUse(pointsUsed === maxPoints ? 0 : maxPoints)}
                      className="ml-auto font-semibold text-brand-600 hover:underline"
                    >
                      {pointsUsed === maxPoints ? "Clear" : `Use ${maxPoints}`}
                    </button>
                  </div>
                ) : (
                  <p className="mt-1.5 text-neutral-500">
                    {pointsBalance < pointsRules.minRedeem
                      ? `Collect ${pointsRules.minRedeem - pointsBalance} more to start using them (minimum ${pointsRules.minRedeem}).`
                      : "Not enough order value to use points on this order."}
                  </p>
                )}
                <p className="mt-2 text-[11px] text-neutral-500">
                  Minimum {pointsRules.minRedeem} points, in multiples of {pointsRules.redeemStep}.
                </p>
              </div>
            )}

            <div className="mt-5 border-t border-neutral-100 pt-5">
              <OrderTotals
                subtotal={subtotal}
                discount={discount}
                shipping={shippingFee}
                pointsRedeemed={pointsUsed * pointsRules.pointValue}
                total={total}
              />
              {pointsToEarn > 0 && (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-neutral-500">
                  <Icon name="points" className="text-[14px] text-amber-500" />
                  You&apos;ll earn {pointsToEarn} {POINTS_NAME} when this order is delivered.
                </p>
              )}
            </div>

            {placeError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                <Icon name="circleExclamation" className="mt-0.5 shrink-0" />
                <span>{placeError}</span>
              </div>
            )}

            <Button
              variant="primary"
              className="mt-5 w-full justify-center"
              onClick={handlePlaceOrder}
              disabled={placing || !selectedShippingId}
            >
              {placing && <Icon name="spinner" className="animate-spin" />}
              {placing
                ? "Placing Order..."
                : paymentProvider === "razorpay"
                  ? "Place Order & Pay"
                  : "Place Order"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
