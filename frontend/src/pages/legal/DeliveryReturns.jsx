import { Link } from "react-router-dom";
import PolicyPage, { GrievanceContact } from "../../components/legal/PolicyPage.jsx";
import { POLICY } from "../../config/legal.js";
import { CONTACT } from "../../config/contact.js";
import { POINTS_NAME } from "../../config/points.js";
import { useSeo } from "../../seo/Seo.jsx";
import { policyMeta } from "../../seo/meta.js";
import { useDeliveryRules } from "../../hooks/useDeliveryRules.js";
import { describeDeliveryRules, freeDeliveryFrom } from "../../utils/delivery.js";

const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

export default function DeliveryReturns() {
  const deliveryRules = useDeliveryRules();
  const freeFrom = freeDeliveryFrom(deliveryRules);
  useSeo(
    policyMeta(
      "Delivery & Returns",
      "/shipping-policy",
      `Home delivery across ${POLICY.deliveryArea} in ${POLICY.deliveryTime}. ${freeFrom != null ? `Free delivery from ${inr(freeFrom)}. ` : ""}${POLICY.returnDays}-day returns and refunds in ${POLICY.refundDays}.`
    )
  );

  const sections = [
    {
      id: "delivery-area",
      title: "Where we deliver",
      body: (
        <>
          <p>
            We currently deliver <strong>only within {POLICY.deliveryArea}</strong>. Please make sure your delivery
            address is in {POLICY.deliveryArea} before placing an order.
          </p>
          <p>
            If an order is placed for an address outside {POLICY.deliveryArea}, we will contact you and cancel it with a
            full refund. For bulk or project orders outside the city, please{" "}
            <a href={`mailto:${CONTACT.email}`} className="text-brand-600 hover:underline">
              write to us
            </a>{" "}
            first.
          </p>
        </>
      ),
    },
    {
      id: "delivery-time",
      title: "Delivery time",
      body: (
        <>
          <p>
            Orders are usually delivered within <strong>{POLICY.deliveryTime}</strong> of order confirmation. Orders
            placed on Sundays or public holidays are processed the next working day.
          </p>
          <p>
            Large items such as air coolers may need a delivery slot; our team will call you to fix a convenient time.
            Delivery times are estimates and can be affected by stock, weather or local restrictions — we will keep you
            informed if there is a delay.
          </p>
        </>
      ),
    },
    {
      id: "delivery-charges",
      title: "Delivery charges",
      body: (
        <ul className="list-disc space-y-1.5 pl-5">
          {/* Live from Admin -> Delivery. Amounts are after any coupon discount. */}
          {describeDeliveryRules(deliveryRules).map((r) => (
            <li key={r.range}>
              {r.range}: <strong>{r.free ? "Free delivery" : r.fee}</strong>
            </li>
          ))}
          <li>Order amounts are after any coupon discount. The exact charge is always shown at checkout before you pay.</li>
        </ul>
      ),
    },
    {
      id: "tracking",
      title: "Tracking your order",
      body: (
        <p>
          You can follow your order under{" "}
          <Link to="/account/orders" className="text-brand-600 hover:underline">
            My Account → Orders
          </Link>
          . When your order is dispatched, the courier name and tracking number appear there.
        </p>
      ),
    },
    {
      id: "on-delivery",
      title: "When your order arrives",
      body: (
        <p>
          Please check the package before accepting it. If the box is damaged, the product is broken, or you received
          the wrong item, tell us within <strong>{POLICY.reportDamageHours} hours</strong> of delivery with photos (an
          unboxing video helps). We will replace the product or refund you in full at no cost to you.
        </p>
      ),
    },
    {
      id: "returns",
      title: `${POLICY.returnDays}-day returns`,
      body: (
        <>
          <p>
            You can return most products within <strong>{POLICY.returnDays} days of delivery</strong> if you change
            your mind, as long as the product is:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>unused and not installed,</li>
            <li>in its original box with all accessories, manuals and warranty card,</li>
            <li>returned with the invoice.</li>
          </ul>
          <p>
            <strong>Not returnable for change of mind:</strong> products that have been installed or used (for example
            a fitted ceiling fan or geyser), products with a damaged or missing original box, and items marked
            non-returnable on the product page. These are still covered by the manufacturer&apos;s warranty — see
            below.
          </p>
          <p>
            To start a return, contact us with your order number. We arrange pickup from your address in{" "}
            {POLICY.deliveryArea}. Once we receive and check the product, we process your refund.
          </p>
        </>
      ),
    },
    {
      id: "cancellation",
      title: "Cancelling an order",
      body: (
        <>
          <p>
            You can cancel an order <strong>any time before it is dispatched</strong> by contacting us with your order
            number. After dispatch, you can refuse the delivery or return the product under the returns policy above.
          </p>
          <p>
            We may cancel an order if a product is out of stock, the delivery address is outside{" "}
            {POLICY.deliveryArea}, or there is a pricing error. You will be told and refunded in full.
          </p>
        </>
      ),
    },
    {
      id: "refunds",
      title: "Refunds",
      body: (
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            Approved refunds are made within <strong>{POLICY.refundDays}</strong>.
          </li>
          <li>Online payments (card, UPI, netbanking) are refunded to the original payment method.</li>
          <li>Cash on Delivery orders are refunded by UPI or bank transfer to the details you share with us.</li>
          <li>
            {POINTS_NAME} you used on a cancelled or returned order go back to your wallet. {POINTS_NAME} earned on a
            returned order are taken back.
          </li>
          <li>Coupon discounts are not paid out in cash.</li>
        </ul>
      ),
    },
    {
      id: "warranty",
      title: "Warranty and repairs",
      body: (
        <p>
          All products come with the manufacturer&apos;s warranty, as stated on the product and warranty card. Faults
          after delivery are handled by the brand&apos;s authorised service centre. Keep your invoice — we are happy to
          help you register a complaint with the brand.
        </p>
      ),
    },
    {
      id: "help",
      title: "Need help?",
      body: (
        <>
          <p>For any delivery, return or refund question, contact us:</p>
          <GrievanceContact contact={CONTACT} />
        </>
      ),
    },
  ];

  return (
    <PolicyPage
      title="Delivery & Returns"
      intro={`We deliver across ${POLICY.deliveryArea}, usually in ${POLICY.deliveryTime}. Here is everything about delivery charges, returns, cancellations and refunds.`}
      sections={sections}
    />
  );
}
