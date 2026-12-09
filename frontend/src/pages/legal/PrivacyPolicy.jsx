import PolicyPage, { GrievanceContact } from "../../components/legal/PolicyPage.jsx";
import { LEGAL, POLICY } from "../../config/legal.js";
import { CONTACT } from "../../config/contact.js";
import { POINTS_NAME } from "../../config/points.js";
import { useSeo } from "../../seo/Seo.jsx";
import { policyMeta } from "../../seo/meta.js";

export default function PrivacyPolicy() {
  useSeo(
    policyMeta(
      "Privacy Policy",
      "/privacy-policy",
      "How IC Electricals collects, uses and protects your personal information when you shop online with us in Guwahati."
    )
  );

  const sections = [
    {
      id: "who-we-are",
      title: "Who we are",
      body: (
        <p>
          This website is run by <strong>{LEGAL.legalName}</strong> ({LEGAL.constitution}, GSTIN {LEGAL.gstin}),
          trading as IC Electricals (&quot;we&quot;, &quot;us&quot;). This policy explains what personal information
          we collect when you use our online store, why, and the choices you have. It follows the Information
          Technology Act, 2000 and its rules, and the Digital Personal Data Protection Act, 2023.
        </p>
      ),
    },
    {
      id: "what-we-collect",
      title: "Information we collect",
      body: (
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Account details:</strong> your name, email address, phone number and password (stored only in
            encrypted, hashed form — we can never see it).
          </li>
          <li>
            <strong>Delivery details:</strong> the addresses you save for delivery and billing.
          </li>
          <li>
            <strong>Order details:</strong> what you buy, order value, coupons used, {POINTS_NAME} earned and used, and
            any notes you add.
          </li>
          <li>
            <strong>GST details (optional):</strong> your GSTIN and registered business name, only if you ask for a GST
            invoice.
          </li>
          <li>
            <strong>Payment details:</strong> online payments are handled by Razorpay, a licensed payment gateway. Your
            card, UPI or bank details go directly to Razorpay — we do not see or store them. We only receive the payment
            status and a payment reference.
          </li>
          <li>
            <strong>Messages you send us:</strong> enquiries, bulk-order requests, reviews and support emails.
          </li>
          <li>
            <strong>Basic technical data:</strong> your browser stores your login, cart and wishlist on your device so
            the site works. Our servers keep standard logs (such as IP address and pages requested) for security.
          </li>
        </ul>
      ),
    },
    {
      id: "how-we-use",
      title: "How we use your information",
      body: (
        <ul className="list-disc space-y-1.5 pl-5">
          <li>To process, deliver and support your orders, returns and refunds.</li>
          <li>To issue invoices, including GST invoices when you ask for one.</li>
          <li>To run your {POINTS_NAME} wallet and apply offers such as first-order discounts.</li>
          <li>To contact you about your order by phone, SMS, WhatsApp or email.</li>
          <li>
            To send offers and news — only if you have agreed, and you can opt out at any time by contacting us or
            using the unsubscribe link.
          </li>
          <li>To prevent fraud, keep the website secure and meet our legal and tax obligations.</li>
        </ul>
      ),
    },
    {
      id: "sharing",
      title: "Who we share it with",
      body: (
        <>
          <p>We never sell your personal information. We share only what is needed with:</p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>our delivery staff or courier partners, to deliver your order in {POLICY.deliveryArea};</li>
            <li>Razorpay, to process online payments and refunds;</li>
            <li>our hosting and email providers, who store data for us under confidentiality obligations;</li>
            <li>brand service centres, only if you ask us to help with a warranty claim;</li>
            <li>government or law-enforcement authorities, when the law requires it.</li>
          </ul>
        </>
      ),
    },
    {
      id: "cookies",
      title: "Cookies and similar technology",
      body: (
        <p>
          We use your browser&apos;s storage only to keep you logged in and remember your cart, wishlist and a few
          preferences (such as whether you have seen an offer pop-up). We do not use advertising cookies. Our pages
          load fonts from Google, which may see your IP address as part of delivering them. If we add analytics or
          advertising tools in future, we will update this policy first.
        </p>
      ),
    },
    {
      id: "retention",
      title: "How long we keep it",
      body: (
        <p>
          We keep your account information while your account is active. Order and invoice records are kept for as
          long as Indian tax and accounting laws require, even if you close your account. Other information is deleted
          or anonymised when it is no longer needed.
        </p>
      ),
    },
    {
      id: "security",
      title: "How we protect it",
      body: (
        <p>
          The website uses encrypted connections (HTTPS), passwords are hashed, and access to customer data is limited
          to staff who need it to serve you. No system is completely secure, but we work to protect your information
          and will inform you and the authorities as required by law if a breach affects you.
        </p>
      ),
    },
    {
      id: "your-rights",
      title: "Your rights",
      body: (
        <>
          <p>You can ask us to:</p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>show you the personal information we hold about you;</li>
            <li>correct or update it (you can also edit your profile and addresses in My Account);</li>
            <li>delete your account and personal information, except records we must keep by law;</li>
            <li>stop sending you marketing messages.</li>
          </ul>
          <p>Write to us using the details below and we will respond as required by law.</p>
        </>
      ),
    },
    {
      id: "children",
      title: "Children",
      body: (
        <p>
          Our store is meant for adults. If you are under 18, please use the site with the involvement of a parent or
          guardian. We do not knowingly collect information from children without parental consent.
        </p>
      ),
    },
    {
      id: "changes",
      title: "Changes to this policy",
      body: (
        <p>
          We may update this policy from time to time. The date at the top shows the latest version. If we make
          important changes, we will tell you on the website or by email.
        </p>
      ),
    },
    {
      id: "contact",
      title: "Grievance Officer and contact",
      body: (
        <>
          <p>
            For any privacy question or complaint, contact our Grievance Officer. We acknowledge complaints within{" "}
            {POLICY.grievanceAckHours} hours and aim to resolve them within {POLICY.grievanceResolveDays} days.
          </p>
          <GrievanceContact contact={CONTACT} />
        </>
      ),
    },
  ];

  return (
    <PolicyPage
      title="Privacy Policy"
      intro="Your privacy matters to us. This page explains, in plain language, what information we collect when you shop with IC Electricals and how we look after it."
      sections={sections}
    />
  );
}
