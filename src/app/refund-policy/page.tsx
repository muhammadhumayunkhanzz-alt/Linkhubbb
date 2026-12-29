import type { Metadata } from "next";
import Link from "next/link";
import { LegalShell } from "@/components/legal-shell";
import { getCurrentUser } from "@/lib/auth";
import { CONTACT_EMAIL, PREMIUM_PRICE_LABEL } from "@/lib/site";

const EFFECTIVE_DATE = "29 December 2026";

export const metadata: Metadata = {
  title: "Refund Policy",
  description:
    "How Linkhub Premium refunds work: the once-off $4.99 unlock, when we refund a Payfast payment, how to request a refund, how long it takes and your rights under South African consumer law.",
  alternates: { canonical: "/refund-policy" },
  openGraph: {
    title: "Linkhub Refund Policy",
    description:
      "When Linkhub Premium is refundable, how to request a refund of your once-off Payfast payment, and how refunds are paid out.",
    url: "/refund-policy",
  },
};

const SECTIONS = [
  { id: "overview", title: "Overview" },
  { id: "summary", title: "The short version" },
  { id: "rights", title: "Your rights under South African law" },
  { id: "when", title: "When we refund" },
  { id: "cannot", title: "When we cannot refund" },
  { id: "how", title: "How to request a refund" },
  { id: "paid", title: "How refunds are paid" },
  { id: "access", title: "What happens to Premium after a refund" },
  { id: "chargebacks", title: "Chargebacks and disputes" },
  { id: "changes", title: "Changes to this policy" },
  { id: "contact", title: "Contact us" },
];

export default async function RefundPolicyPage() {
  const user = await getCurrentUser().catch(() => null);

  return (
    <LegalShell
      authed={Boolean(user)}
      kicker="Legal"
      title="Refund Policy"
      intro="Premium is a small once-off purchase, so we have kept our refund rules short and clear. This policy explains when you can get your money back, how to ask and how long it takes."
      effectiveDate={EFFECTIVE_DATE}
      sections={SECTIONS}
    >
      <section id="overview">
        <h2>1. Overview</h2>
        <p>
          Linkhub Premium is a once-off digital upgrade that unlocks extra features on your Linkhub account for
          good. It costs {PREMIUM_PRICE_LABEL}, paid in South African rand through Payfast, and it never renews.
        </p>
        <p>
          This Refund Policy explains when and how a Premium payment can be refunded. It forms part of our{" "}
          <Link href="/terms">Terms of Service</Link> and should be read together with our{" "}
          <Link href="/privacy">Privacy Policy</Link>, which explains how we handle the limited payment information
          we receive. In this policy, “Premium” means the once-off upgrade and “Payfast” means Payfast, our
          independent payment service provider.
        </p>
      </section>

      <section id="summary">
        <h2>2. The short version</h2>
        <ul>
          <li>Premium is a digital product. It unlocks immediately once Payfast confirms your payment.</li>
          <li>
            If you were charged twice, charged in error, or paid and never received Premium, tell us and we will
            make it right — with a full refund if we cannot fix it.
          </li>
          <li>
            If you changed your mind and have not used any Premium-only features, ask within 7 days of the payment
            and we will refund you in full.
          </li>
          <li>
            Refunds go back through Payfast to the original payment method. We will never ask for your card
            number, CVV or online banking password.
          </li>
          <li>Nothing in this policy takes away rights you have under South African consumer law.</li>
        </ul>
      </section>

      <section id="rights">
        <h2>3. Your rights under South African law</h2>
        <p>
          Nothing in this policy excludes, limits or replaces any right or remedy you have under the Consumer
          Protection Act 68 of 2008, the Electronic Communications and Transactions Act 25 of 2002 or any other
          law that applies to you. If the law gives you a stronger right to a refund or another remedy than this
          policy does, the law applies and we will honour it.
        </p>
        <p>
          Because Premium is digital content that unlocks straight away, it is supplied to you as soon as Payfast
          confirms your payment. The quickest way to raise any concern is to email us using the steps in section 6
          below, so that we can look into it and put things right.
        </p>
      </section>

      <section id="when">
        <h2>4. When we refund</h2>
        <p>We will refund a Premium payment in full in the following situations:</p>
        <ul>
          <li>
            <strong>You were charged more than once.</strong> If a Payfast payment for the same purchase was
            duplicated, we refund the extra charge.
          </li>
          <li>
            <strong>You paid, but Premium was never unlocked.</strong> If Payfast confirms your payment and Premium
            still is not active on your account after 48 hours, contact us. If we cannot activate it, we refund
            you.
          </li>
          <li>
            <strong>An unauthorised or erroneous charge.</strong> If you see a Premium charge on your account that
            you did not make or authorise, tell us. Once we have verified what happened, we refund it.
          </li>
          <li>
            <strong>You changed your mind and have not used Premium.</strong> If you ask within 7 days of the
            payment and have not used any Premium-only features, we refund you in full. Premium-only features
            include the Paper, Ink and Noir themes, pill and outline buttons, grid and spotlight layouts, link
            scheduling, hiding the Linkhub badge, and the email signup box.
          </li>
          <li>
            <strong>The law requires it.</strong> Where applicable consumer law gives you a right to a refund or
            remedy, we will honour it.
          </li>
        </ul>
      </section>

      <section id="cannot">
        <h2>5. When we cannot refund</h2>
        <p>Outside the situations in section 4, we do not refund Premium payments. In particular:</p>
        <ul>
          <li>
            <strong>You have already used Premium-only features</strong> and then changed your mind. Those features
            cannot be returned once used, and the unlock has been delivered to your account.
          </li>
          <li>
            <strong>Your account was suspended or terminated for breaching our Terms</strong>, including illegal
            or harmful use. This does not affect any right you may have under applicable law.
          </li>
          <li>
            <strong>You no longer need Premium</strong> because you stopped using Linkhub or closed your page. Your
            page stays live on the free plan if you decide not to keep Premium.
          </li>
          <li>
            <strong>Bank or currency fees.</strong> Payfast settles in South African rand. Depending on your bank
            or card, exchange rates or transaction fees may add to what you see on your statement; those fees are
            charged by your bank or Payfast and are outside our control. We refund the rand amount Linkhub received
            for the purchase.
          </li>
        </ul>
      </section>

      <section id="how">
        <h2>6. How to request a refund</h2>
        <p>
          Email <a href={`mailto:${CONTACT_EMAIL}?subject=Refund%20request`}>{CONTACT_EMAIL}</a> with the subject
          line “Refund request”. Please include:
        </p>
        <ul>
          <li>the email address on your Linkhub account;</li>
          <li>
            the payment reference (it starts with a code shown in your dashboard under Billing → Payment history)
            or the date and amount of the payment; and
          </li>
          <li>a short description of the problem or why you are asking for a refund.</li>
        </ul>
        <p>
          Send the request from the email address linked to your account, or be ready to confirm you own the
          account. Never send us your full card number, CVV, online banking password or one-time PIN — we do not
          need them and will never ask for them. We aim to reply within 5 business days. We may ask for a little
          more information so we can find your payment and check what happened.
        </p>
      </section>

      <section id="paid">
        <h2>7. How refunds are paid</h2>
        <p>
          Approved refunds are processed through Payfast, back to the original payment method you used. We
          normally submit an approved refund to Payfast within 5 business days, and it usually reflects in your
          account within 10 business days after that. The exact timing depends on Payfast and your bank or card
          issuer, which we do not control.
        </p>
        <p>
          Refunds are made in South African rand for the amount Linkhub received. We cannot refund to a different
          card, bank account or person, and we do not pay refunds in cash or by another method.
        </p>
      </section>

      <section id="access">
        <h2>8. What happens to Premium after a refund</h2>
        <p>
          When a refund is processed, Premium is removed from the account and the account returns to the free plan.
          Your page stays live, links stay in place, and Premium-only styling reverts to the free defaults
          (the Mono theme, rounded buttons and classic layout). The email signup box is switched off, so no new
          signups are collected on the free plan.
        </p>
        <p>
          If the refund is for a duplicate charge and one valid payment for the purchase remains, Premium stays
          active on your account.
        </p>
      </section>

      <section id="chargebacks">
        <h2>9. Chargebacks and disputes</h2>
        <p>
          If you are unhappy with a Premium charge, please contact us first — most problems can be sorted out
          quickly. If you raise a chargeback or dispute with your bank or Payfast instead, Premium may be
          suspended on your account while the dispute is investigated. If the dispute is resolved in your favour,
          we will cancel the charge and end the Premium access; if it is resolved in ours, we will restore Premium
          on request. Accounts used for fraudulent chargebacks may be suspended.
        </p>
      </section>

      <section id="changes">
        <h2>10. Changes to this policy</h2>
        <p>
          We may update this policy from time to time, for example if our payment provider changes or the law
          does. We will change the effective date at the top of this page and, for material changes, give
          reasonable notice to account holders where practical. Changes apply from the date they are posted and
          do not reduce your rights in relation to a Premium purchase you already paid for.
        </p>
      </section>

      <section id="contact">
        <h2>11. Contact us</h2>
        <p>
          Questions about this policy or a payment? Email{" "}
          <a href={`mailto:${CONTACT_EMAIL}?subject=Refund%20request`}>{CONTACT_EMAIL}</a> and put “Refund request”
          in the subject line for a refund. For anything else about payments, billing or your account, the same
          address reaches us.
        </p>
      </section>
    </LegalShell>
  );
}
