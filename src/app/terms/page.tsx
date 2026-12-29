import type { Metadata } from "next";
import Link from "next/link";
import { LegalShell } from "@/components/legal-shell";
import { getCurrentUser } from "@/lib/auth";
import { CONTACT_EMAIL, FREE_LINK_LIMIT, PREMIUM_PRICE_LABEL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The rules for using Linkhub: accounts, acceptable use, public pages, Premium once-off for $4.99, Payfast payments, refunds, termination and liability.",
  alternates: { canonical: "/terms" },
  openGraph: {
    title: "Linkhub Terms of Service",
    description: "The agreement between you and Linkhub for using our link-in-bio pages and the once-off Premium unlock.",
    url: "/terms",
  },
};

const SECTIONS = [
  { id: "acceptance", title: "Acceptance of these terms" },
  { id: "eligibility", title: "Eligibility and your account" },
  { id: "content", title: "Your page and content" },
  { id: "acceptable-use", title: "Acceptable use" },
  { id: "public", title: "Public pages" },
  { id: "premium", title: "Premium plan" },
  { id: "payments", title: "Payments with Payfast" },
  { id: "refunds", title: "Cancellation and refunds" },
  { id: "third-party", title: "Third-party links and services" },
  { id: "availability", title: "Availability and changes" },
  { id: "termination", title: "Suspension and termination" },
  { id: "disclaimers", title: "Disclaimers" },
  { id: "liability", title: "Limitation of liability" },
  { id: "indemnity", title: "Indemnity" },
  { id: "law", title: "Governing law" },
  { id: "changes", title: "Changes to these terms" },
  { id: "contact", title: "Contact us" },
];

export default async function TermsPage() {
  const user = await getCurrentUser().catch(() => null);

  return (
    <LegalShell
      authed={Boolean(user)}
      kicker="Legal"
      title="Terms of Service"
      intro="These terms are the agreement between you and Linkhub. They explain what you can expect from us, what we expect from you, and how Premium and Payfast payments work."
      sections={SECTIONS}
    >
      <section id="acceptance">
        <h2>1. Acceptance of these terms</h2>
        <p>
          These Terms of Service (“Terms”) govern your access to and use of the Linkhub website at{" "}
          <strong>linkhubbb.vercel.app</strong>, including your public Linkhub page, dashboard and Premium features
          (together, the “Service”). The Service is operated under the name Linkhub (“Linkhub”, “we”, “us”).
        </p>
        <p>
          By creating an account, using the dashboard, publishing a page or buying Premium, you agree to these
          Terms and to our <Link href="/privacy">Privacy Policy</Link>. If you do not agree, do not use the
          Service. If you use Linkhub for a business, you confirm that you may bind that business to these Terms.
        </p>
      </section>

      <section id="eligibility">
        <h2>2. Eligibility and your account</h2>
        <p>You must be at least 18 years old (or the age of majority where you live) to use Linkhub.</p>
        <p>
          You agree to give accurate sign-up information, keep it up to date, choose a password you do not use
          elsewhere, and keep your login details confidential. You are responsible for activity that happens under
          your account. If you believe someone else has accessed it, change your password in Settings and email us
          at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
        <p>
          Your username forms part of your public page address. We may reclaim or require a change of usernames
          that impersonate others, infringe rights or are reserved for Linkhub operations. Usernames are licensed
          to you for as long as your account is active and compliant with these Terms.
        </p>
      </section>

      <section id="content">
        <h2>3. Your page and content</h2>
        <p>
          You keep ownership of the content you add to Linkhub, such as your name, bio, images and link details.
          You give Linkhub a worldwide, non-exclusive, royalty-free licence to host, store, reproduce, display and
          transmit that content only as needed to operate, secure and promote the Service you asked for (for
          example, showing your page to visitors, generating a preview card and listing an indexable page in
          our sitemap).
        </p>
        <p>
          You confirm that you own or have permission to use everything you publish and that your page does not
          break the law or anyone else&apos;s rights. You are responsible for the destinations you link to and for
          keeping those links accurate and lawful. We do not endorse third-party destinations.
        </p>
        <p>
          <strong>Email signups.</strong> Premium lets you switch on an email signup box on your page. You are
          responsible for the email addresses your visitors submit: collect and use them lawfully (including
          obtaining any consent that applies under POPIA), make clear what people are signing up for, and honour
          unsubscribe or deletion requests promptly. You can view, export and delete signups from your dashboard.
          Once you export a list, you are responsible for keeping that file secure and for using it in line with
          applicable direct-marketing law.
        </p>
      </section>

      <section id="acceptable-use">
        <h2>4. Acceptable use</h2>
        <p>You may not use Linkhub to:</p>
        <ul>
          <li>break any law, regulation or court order, or promote illegal activity;</li>
          <li>phish, defraud, mislead, impersonate or deceive people, or distribute malware or unwanted software;</li>
          <li>link to content that exploits or harms minors, incites violence, harasses others or violates human rights;</li>
          <li>infringe intellectual property, privacy or other rights, including by sharing non-consensual intimate content;</li>
          <li>send spam, run fake engagement schemes, or use misleading redirects or cloaking;</li>
          <li>probe, scan, overload, disrupt or attempt to gain unauthorised access to the Service, other accounts or our systems;</li>
          <li>scrape the Service at scale, bypass rate limits or plan limits, or use automated means to create accounts;</li>
          <li>resell or sublicense the Service without our written permission; or</li>
          <li>use the Service for high-risk activities where a failure could cause death, serious injury or catastrophic loss.</li>
        </ul>
        <p>
          We may remove content, disable links or restrict access where we reasonably believe this section has been
          breached, or where needed to protect users, the public or the Service.
        </p>
      </section>

      <section id="public">
        <h2>5. Public pages</h2>
        <p>
          Linkhub pages are public by design. Anyone with the address can view a published page, and public pages
          may be indexed by search engines unless you change your Settings. Do not publish
          confidential information, another person&apos;s private information without permission, or anything you
          do not have the right to share.
        </p>
        <p>
          You can unpublish your page at any time. We try to update search indexes and remove pages from the sitemap
          promptly, but we do not control how quickly third-party search engines refresh their own caches.
        </p>
      </section>

      <section id="premium">
        <h2>6. Premium plan</h2>
        <p>
          The free plan includes one public page that stays live for as long as your account is open, up to{" "}
          {FREE_LINK_LIMIT} links, analytics for 7, 30 or 90 days (including traffic sources, top links and CSV
          export), a QR code, sharing, SEO controls and account privacy tools. Premium is an optional once-off
          unlock priced at <strong>{PREMIUM_PRICE_LABEL}</strong>. At the date of these Terms it includes:
        </p>
        <ul>
          <li>up to 500 links;</li>
          <li>the Paper, Ink and Noir page themes;</li>
          <li>pill and outline button styles, and grid and spotlight layouts;</li>
          <li>link scheduling with start and end times; and</li>
          <li>the option to hide the “Made with Linkhub” badge.</li>
        </ul>
        <p>
          Premium is a licence to use these features on your account, not a sale of the software. It is unlocked
          once and does not expire or renew. We may improve, adjust or replace Premium features from time to time,
          provided we do not materially reduce the core benefits you have already paid for. Premium is personal to
          your account, has no cash value and cannot be transferred or resold.
        </p>
      </section>

      <section id="payments">
        <h2>7. Payments with Payfast</h2>
        <p>
          Premium is bought as a single once-off payment through Payfast, an independent payment service provider.
          The price shown is {PREMIUM_PRICE_LABEL}. Payfast processes payments in South African rand (ZAR), and the
          Payfast checkout displays the exact amount and currency before you confirm. By paying, you also agree to
          Payfast&apos;s terms and privacy policy.
        </p>
        <p>
          <strong>No subscription or auto-renewal.</strong> Linkhub does not store a recurring mandate and will
          never charge your payment method again. Premium unlocks permanently on your account once Payfast confirms
          your payment, and you do not need to buy it again.
        </p>
        <p>
          Premium activates when Payfast confirms your payment to us. If a payment is pending, failed, reversed or
          disputed, Premium may be delayed, withheld or removed. You are responsible for any chargeback or reversal
          caused by a payment you authorised.
        </p>
      </section>

      <section id="refunds">
        <h2>8. Cancellation and refunds</h2>
        <p>
          There is no recurring subscription to cancel. Premium is a single once-off payment that stays unlocked
          on your account. Our <Link href="/refund-policy">Refund Policy</Link> explains when a Premium payment can
          be refunded, how to request a refund and how refunds are paid through Payfast, and it forms part of these
          Terms.
        </p>
        <p>
          Because Premium is digital content and access is unlocked immediately after Payfast confirms payment, the
          Premium unlock is generally non-refundable once activated, except where applicable law (including the South
          African Consumer Protection Act and Electronic Communications and Transactions Act) gives you a right to a
          remedy, or where we fail to provide the Premium features you paid for and cannot fix the problem within a
          reasonable time. If you were charged in error, were charged twice, or did not receive Premium after a
          successful payment, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> within 7 days with your
          payment reference and we will investigate promptly.
        </p>
        <p>
          Approved refunds are returned through Payfast to the original payment method where possible. Nothing in
          these Terms excludes rights you cannot lawfully waive as a consumer.
        </p>
      </section>

      <section id="third-party">
        <h2>9. Third-party links and services</h2>
        <p>
          Linkhub pages contain links to websites and services run by other people. Those destinations are not
          under our control, and we are not responsible for their content, products, security or privacy practices.
          A link on Linkhub is not an endorsement. Use your own judgment before sharing personal or payment
          information with a third party.
        </p>
      </section>

      <section id="availability">
        <h2>10. Availability and changes</h2>
        <p>
          We work to keep Linkhub available, fast and secure, but the Service is provided on an “as available” basis
          and we do not promise uninterrupted or error-free operation. We may perform maintenance, update features,
          change limits or discontinue parts of the Service. Where a change materially affects a Premium unlock you
          have already paid for, we will act reasonably — for example by offering the equivalent benefit or a
          pro-rata refund for the unused portion of your purchase.
        </p>
      </section>

      <section id="termination">
        <h2>11. Suspension and termination</h2>
        <p>
          You can stop using Linkhub at any time and delete your account in Settings. Deleting your account is
          permanent: your page, links, analytics and Premium access are removed, and your username may not be
          recoverable.
        </p>
        <p>
          We may suspend or terminate your access, with or without notice, if we reasonably believe you have
          seriously or repeatedly breached these Terms, if required by law, or if your page creates a security,
          legal or operational risk for Linkhub or others. Where appropriate, we will try to tell you why and give
          you a chance to fix the issue. Sections that by their nature should survive termination — including
          content licences needed for backups, payment obligations, disclaimers, liability limits, indemnities and
          governing law — will continue to apply.
        </p>
      </section>

      <section id="disclaimers">
        <h2>12. Disclaimers</h2>
        <p>
          To the maximum extent permitted by law, Linkhub is provided “as is” and “as available”, and we disclaim
          implied warranties of merchantability, fitness for a particular purpose and non-infringement. We do not
          warrant that your page will achieve any particular number of visitors, clicks, search ranking, sales or
          revenue, or that third-party links will remain available. You are responsible for keeping your own
          backups of important link destinations and content.
        </p>
        <p>
          Nothing in these Terms limits any consumer rights you have under the Consumer Protection Act 68 of 2008
          or other mandatory law that cannot be excluded.
        </p>
      </section>

      <section id="liability">
        <h2>13. Limitation of liability</h2>
        <p>
          To the maximum extent permitted by law, Linkhub and the people who operate it will not be liable for
          indirect, incidental, special, consequential or punitive damages, or for lost profits, revenue, goodwill,
          data or business opportunities, arising out of or relating to the Service, even if we were advised such
          damages were possible.
        </p>
        <p>
          Our total aggregate liability for all claims relating to the Service in any 12-month period is limited to
          the greater of (a) the amount you paid Linkhub for Premium in the 12 months before the event giving rise
          to the claim, or (b) ZAR 500. This limitation does not apply to fraud, wilful misconduct, gross negligence,
          or any liability that cannot lawfully be limited.
        </p>
      </section>

      <section id="indemnity">
        <h2>14. Indemnity</h2>
        <p>
          To the extent permitted by law, you agree to indemnify and hold harmless Linkhub and the people who
          operate it from claims, losses, liabilities and reasonable costs (including legal fees) arising from your
          content, your linked destinations, your breach of these Terms or your violation of any law or
          third-party right. We will tell you about any such claim and may reasonably participate in its defence.
          This section does not apply to the extent a claim is caused by our own negligence or breach.
        </p>
      </section>

      <section id="law">
        <h2>15. Governing law</h2>
        <p>
          These Terms are governed by the laws of the Republic of South Africa, without regard to conflict-of-law
          rules. You and Linkhub consent to the jurisdiction of the South African courts for disputes arising from
          these Terms, without taking away any right you have to bring a claim in a court that is competent where
          you live. Before starting formal proceedings, please contact us so we can try to resolve the issue
          informally.
        </p>
      </section>

      <section id="changes">
        <h2>16. Changes to these terms</h2>
        <p>
          We may update these Terms from time to time, for example when we add features or when the law changes.
          We will change the effective date above and, for material changes, give reasonable notice to account
          holders (for example by a dashboard notice or email). Changes apply from the date they are posted and do
          not retroactively reduce rights you have already paid for. If you do not agree to an updated version,
          stop using the Service and delete your account.
        </p>
      </section>

      <section id="contact">
        <h2>17. Contact us</h2>
        <p>
          Questions about these Terms, payments or your account? Email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We will do our best to respond clearly and
          quickly.
        </p>
      </section>
    </LegalShell>
  );
}
