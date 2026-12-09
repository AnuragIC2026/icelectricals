import { Link } from "react-router-dom";
import PolicyPage, { GrievanceContact } from "../../components/legal/PolicyPage.jsx";
import { LEGAL, POLICY } from "../../config/legal.js";
import { CONTACT } from "../../config/contact.js";
import { FIRST_ORDER_OFFER } from "../../config/offers.js";
import { POINTS_NAME, POINTS_RULES } from "../../config/points.js";
import { useSeo } from "../../seo/Seo.jsx";
import { policyMeta } from "../../seo/meta.js";

const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

export default function Terms() {
  useSeo(
    policyMeta(
      "Terms of Service",
      "/terms",
      "Terms for shopping at IC Electricals online — orders, payments, offers, IC Points, GST invoices, delivery in Guwahati and warranty."
    )
  );

  const sections = [
    {
      id: "about",
      title: "About these terms",
      body: (
        <>
          <p>
            These terms apply when you use this website or buy from it. The store is operated by{" "}
            <strong>{LEGAL.legalName}</strong>, {LEGAL.constitution}, trading as IC Electricals (&quot;we&quot;,
            &quot;us&quot;). By placing an order you agree to these terms, our{" "}
            <Link to="/privacy-policy" className="text-brand-600 hover:underline">
              Privacy Policy
            </Link>{" "}
            and our{" "}
            <Link to="/shipping-policy" className="text-brand-600 hover:underline">
              Delivery &amp; Returns policy
            </Link>
            .
          </p>
          <div className="rounded-2xl border border-neutral-200/70 bg-neutral-50 p-5 text-sm">
            <p className="font-semibold text-neutral-900">Legal information</p>
            <p className="mt-1">
              {LEGAL.legalName} ({LEGAL.constitution})
              <br />
              GSTIN: {LEGAL.gstin}
              <br />
              Registered office: {LEGAL.registeredAddress}
            </p>
            <p className="mt-2 text-neutral-500">
              We are an online store; this is our registered office, not a showroom.
            </p>
          </div>
        </>
      ),
    },
    {
      id: "account",
      title: "Your account",
      body: (
        <p>
          You need an account to place an order. Please give accurate details and keep your password private — you are
          responsible for orders placed from your account. You must be 18 or older, or use the site with a parent or
          guardian. We may suspend accounts used for fraud or misuse of offers.
        </p>
      ),
    },
    {
      id: "products-prices",
      title: "Products and prices",
      body: (
        <ul className="list-disc space-y-1.5 pl-5">
          <li>All prices are in Indian Rupees (₹) and include GST.</li>
          <li>Delivery charges, if any, are shown separately at checkout.</li>
          <li>
            Product photos and descriptions are for guidance; colours and finishes may vary slightly. Specifications are
            as provided by the manufacturer.
          </li>
          <li>
            We sell Crompton and other brands. Brand names and logos belong to their owners; their use on this site does
            not mean we are endorsed by them unless stated.
          </li>
          <li>
            If a price or product detail is clearly wrong, we may cancel the order and refund you in full, even after
            confirmation.
          </li>
        </ul>
      ),
    },
    {
      id: "orders",
      title: "Orders",
      body: (
        <p>
          Your order is confirmed when you receive an order number. We may decline or cancel an order if the product is
          out of stock, the address is outside our delivery area ({POLICY.deliveryArea}), payment fails, or we suspect
          fraud. If we cancel after you have paid, you get a full refund.
        </p>
      ),
    },
    {
      id: "payments",
      title: "Payments",
      body: (
        <p>
          You can pay online by card, UPI or netbanking through Razorpay, or by Cash on Delivery where available. If an
          online payment is interrupted, your order is saved and you can retry payment from the order page. Orders are
          dispatched only after payment is confirmed (except Cash on Delivery).
        </p>
      ),
    },
    {
      id: "offers",
      title: "Coupons and offers",
      body: (
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Only one coupon can be used per order.</li>
          <li>
            <strong>{FIRST_ORDER_OFFER.code}</strong>: {inr(FIRST_ORDER_OFFER.discount)} off your first order of{" "}
            {inr(FIRST_ORDER_OFFER.minOrder)} or more. It can be used once per customer, on the first order that is paid
            online or placed as Cash on Delivery and not cancelled. Creating extra accounts to reuse it is not allowed.
          </li>
          <li>Offers have no cash value and cannot be exchanged.</li>
          <li>We may change or end any offer at any time; orders already placed keep the offer they were placed with.</li>
        </ul>
      ),
    },
    {
      id: "points",
      title: POINTS_NAME,
      body: (
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            You earn 1 point for every {inr(POINTS_RULES.rupeesPerPoint)} you pay (₹100 + 18% GST), excluding delivery
            charges and the value of points used. Points are added when your order is delivered.
          </li>
          <li>
            1 point = {inr(POINTS_RULES.pointValue)} off a future order. Points can be used from{" "}
            {POINTS_RULES.minRedeem} points, in multiples of {POINTS_RULES.redeemStep}, and cannot pay for the whole
            order.
          </li>
          <li>
            Points used on a cancelled or returned order are given back; points earned on a returned order are taken
            back.
          </li>
          <li>
            Points have no cash value, cannot be transferred or sold, and lapse if your account is closed. Points do not
            currently expire; we will give at least 30 days&apos; notice before introducing any expiry or changing the
            programme.
          </li>
        </ul>
      ),
    },
    {
      id: "gst-invoice",
      title: "GST invoices",
      body: (
        <p>
          Business customers can ask for a GST invoice by entering their GSTIN and registered business name at
          checkout. Please check these carefully — they must be given when you order, and we cannot change an invoice
          after it is issued except as allowed under GST law. The invoice uses the billing address on your order.
        </p>
      ),
    },
    {
      id: "delivery-returns",
      title: "Delivery, returns and refunds",
      body: (
        <p>
          We deliver only within {POLICY.deliveryArea}. Delivery times, charges, {POLICY.returnDays}-day returns,
          cancellations and refunds are explained in our{" "}
          <Link to="/shipping-policy" className="text-brand-600 hover:underline">
            Delivery &amp; Returns policy
          </Link>
          , which forms part of these terms.
        </p>
      ),
    },
    {
      id: "warranty",
      title: "Warranty",
      body: (
        <p>
          Products are covered by the manufacturer&apos;s warranty as stated on the product. Warranty service is
          provided by the brand&apos;s authorised service centres; we will help you raise a claim. The warranty does not
          cover damage from incorrect installation, voltage fluctuations, misuse or unauthorised repair, as set out in
          the brand&apos;s warranty terms.
        </p>
      ),
    },
    {
      id: "use-of-site",
      title: "Using this website",
      body: (
        <p>
          Please don&apos;t misuse the site — for example by trying to access other people&apos;s accounts, disrupting
          the service, copying content for commercial use, or posting false reviews. Content on this site (text,
          design, our logo) belongs to us or our licensors.
        </p>
      ),
    },
    {
      id: "liability",
      title: "Our responsibility to you",
      body: (
        <p>
          We take care to keep the website accurate and available, but it may occasionally be unavailable or contain
          errors. To the extent allowed by law, our total responsibility for any order is limited to the amount you paid
          for it, and we are not responsible for indirect losses. Nothing in these terms limits your rights under the
          Consumer Protection Act, 2019.
        </p>
      ),
    },
    {
      id: "law",
      title: "Governing law",
      body: (
        <p>
          These terms are governed by the laws of India. Any dispute will be subject to the courts at{" "}
          {LEGAL.jurisdiction}, without affecting your right to approach a consumer commission.
        </p>
      ),
    },
    {
      id: "changes",
      title: "Changes to these terms",
      body: (
        <p>
          We may update these terms. The version on the site when you place an order applies to that order. The date at
          the top shows the latest update.
        </p>
      ),
    },
    {
      id: "contact",
      title: "Grievance Officer and contact",
      body: (
        <>
          <p>
            For complaints or questions about these terms, contact our Grievance Officer. We acknowledge complaints
            within {POLICY.grievanceAckHours} hours and aim to resolve them within {POLICY.grievanceResolveDays} days.
          </p>
          <GrievanceContact contact={CONTACT} />
        </>
      ),
    },
  ];

  return (
    <PolicyPage
      title="Terms of Service"
      intro="Please read these terms before you order. They explain how ordering, payments, offers, IC Points, delivery and warranty work at IC Electricals."
      sections={sections}
    />
  );
}
