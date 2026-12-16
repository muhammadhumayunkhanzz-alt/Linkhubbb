import type { Metadata } from "next";
import Link from "next/link";
import { LegalShell } from "@/components/legal-shell";
import { getCurrentUser } from "@/lib/auth";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Linkhub collects, uses, stores and protects your personal information — including cookies, analytics, Payfast payments, retention and your privacy rights.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Linkhub Privacy Policy",
    description: "What Linkhub collects, why, how long we keep it, and the rights you have over your data.",
    url: "/privacy",
  },
};

const SECTIONS = [
  { id: "overview", title: "Overview" },
  { id: "information", title: "Information we collect" },
  { id: "use", title: "How we use information" },
  { id: "cookies", title: "Cookies and local storage" },
  { id: "public", title: "Public pages and search" },
  { id: "payments", title: "Payments and Payfast" },
  { id: "sharing", title: "Processors and sharing" },
  { id: "retention", title: "How long we keep data" },
  { id: "security", title: "How we protect data" },
  { id: "rights", title: "Your privacy rights" },
  { id: "children", title: "Children" },
  { id: "transfers", title: "International transfers" },
  { id: "changes", title: "Changes to this policy" },
  { id: "contact", title: "Contact us" },
];

export default async function PrivacyPage() {
  const user = await getCurrentUser().catch(() => null);

  return (
    <LegalShell
      authed={Boolean(user)}
      kicker="Legal"
      title="Privacy Policy"
      intro="This policy explains what information Linkhub collects, why we collect it, how we protect it and the choices you have. We keep it as clear as we can."
      sections={SECTIONS}
    >
      <section id="overview">
        <h2>1. Overview</h2>
        <p>
          Linkhub (“Linkhub”, “we”, “us” or “our”) operates the website at{" "}
          <strong>linkhubbb.vercel.app</strong> and the related services (together, the “Service”). Linkhub lets
          people create one public page for the links they want to share, see basic analytics about that page, and
          or optionally unlock Premium once.
        </p>
        <p>
          This Privacy Policy applies when you visit the Service, create an account, publish a page, click links or
          buy Premium. It should be read together with our <Link href="/terms">Terms of Service</Link>. Words such as
          “personal information” have the meaning given in applicable data protection law, including the Protection
          of Personal Information Act 4 of 2013 (“POPIA”) in South Africa.
        </p>
        <p>
          We do not sell your personal information, we do not run third-party advertising trackers, and we do not
          use your page content to train advertising profiles.
        </p>
      </section>

      <section id="information">
        <h2>2. Information we collect</h2>
        <h3>Account information</h3>
        <p>
          When you sign up we collect your name, email address, chosen username and password. Passwords are never
          stored in plain text: we store only a salted, one-way scrypt hash. You may also add an optional bio and
          an optional profile photo URL.
        </p>
        <h3>Page content</h3>
        <p>
          We store the links you add (titles, destination URLs, descriptions, link type, order, active state and,
          on Premium, schedule times), together with your page design and SEO settings. This content is needed to
          display your page.
        </p>
        <h3>Email signups on Premium pages</h3>
        <p>
          If a page owner switches on the email signup box, visitors can choose to leave their email address. That
          address is stored together with the page it was submitted to and the time of signup. It is shown only to
          that page owner, who can export it as a CSV file or delete it. Linkhub does not use these addresses for
          its own marketing and does not sell them. Page owners are responsible for how they use the addresses they
          collect, including obtaining any consent that applies and honouring unsubscribe or deletion requests.
        </p>
        <h3>Analytics and click data</h3>
        <p>
          When someone visits your public page we record a “view”, and when they tap a link we record a “click”.
          Each event includes the profile it belongs to, the link (for clicks), the time and, where available, a
          traffic source such as the referring website&apos;s domain or a campaign label. We do not store IP
          addresses or full browser fingerprints with analytics events. Analytics are shown to you in aggregate.
        </p>
        <h3>Payment information</h3>
        <p>
          If you buy Premium, we store a payment reference, the amount and currency, the status (for example
          pending or complete), any Payfast reference needed to reconcile the payment, and the start and end of
          your Premium period. We do not receive or store your full card number, CVV or online banking
          credentials — Payfast handles that data.
        </p>
        <h3>Security and technical information</h3>
        <p>
          When you use the Service, our hosting provider and servers process technical data needed to deliver and
          protect it, such as your IP address, browser type, device information, requested URL, timestamps and
          security signals. We use your IP address transiently to apply rate limits and block abuse; the rate-limit
          table stores only a one-way hash of an identifier together with a counter and expiry time.
        </p>
      </section>

      <section id="use">
        <h2>3. How we use information</h2>
        <p>We use personal information to:</p>
        <ul>
          <li>create and operate your account, sign you in and keep your session secure;</li>
          <li>publish, render and improve your public Linkhub page;</li>
          <li>calculate views, clicks, click-through rates, top links and traffic sources for your dashboard;</li>
          <li>process Premium purchases, confirm payment with Payfast and maintain your lifetime Premium unlock;</li>
          <li>store email addresses that visitors choose to submit through a page owner&apos;s signup box, so that owner can view and export them;</li>
          <li>protect the Service against fraud, abuse, attacks and violations of our Terms;</li>
          <li>respond to your support and privacy requests;</li>
          <li>comply with legal obligations and enforce our legal rights; and</li>
          <li>understand overall product usage so we can improve Linkhub.</li>
        </ul>
        <p>
          Under POPIA and similar laws, we rely on these bases: performance of our contract with you (providing the
          Service you signed up for); our legitimate interests (securing the Service, preventing abuse and
          understanding aggregate usage); your consent where we ask for it; and compliance with legal duties. You
          can object to processing based on legitimate interests as described under “Your privacy rights”.
        </p>
      </section>

      <section id="cookies">
        <h2>4. Cookies and local storage</h2>
        <p>Linkhub uses a very small set of first-party storage:</p>
        <ul>
          <li>
            <strong>linkhub_session</strong> — an essential, HTTP-only cookie that keeps you signed in for up to 30
            days. It contains a random session token; our database stores only a hash of that token. It is required
            for the dashboard to work.
          </li>
          <li>
            <strong>linkhub_ref</strong> — a short-lived attribution cookie (up to one hour) that remembers the
            traffic source or campaign label that brought a visitor to a Linkhub page, so a click can be credited
            to that source. It contains only a domain or campaign label, never an IP address.
          </li>
          <li>
            <strong>Session storage</strong> — public pages use a small browser session-storage flag to avoid
            counting the same visitor twice in one browser session.
          </li>
        </ul>
        <p>
          We do not set advertising cookies or allow third-party ad networks to track visitors on Linkhub pages.
          Most browsers let you block or clear cookies; blocking the essential session cookie means you will not be
          able to sign in.
        </p>
      </section>

      <section id="public">
        <h2>5. Public pages and search engines</h2>
        <p>
          A Linkhub page is designed to be shared publicly. Anything you put on your page — your name, username,
          bio, photo URL and links — can be viewed by anyone with the address and may appear in search results.
          Do not add information you want to keep private.
        </p>
        <p>
          Public, indexable pages are listed in our sitemap and may be shown in search engines. In Settings you can
          turn off search-engine indexing, which also removes your page from our sitemap while keeping it reachable
          by direct link. Search engines may keep older copies for a while; removing those copies requires a request
          to the search engine itself. Setting your page to unpublished makes it return “not found” to visitors.
        </p>
      </section>

      <section id="payments">
        <h2>6. Payments and Payfast</h2>
        <p>
          Premium payments are processed by Payfast, an independent payment service provider. When you choose to
          buy Premium, we share the information needed to process the payment — your name, email address, the
          order reference, the amount and an internal account identifier — with Payfast. Payfast also collects and
          processes your payment details under its own terms and privacy policy.
        </p>
        <p>
          Payfast sends us a payment notification after you pay. We verify that notification cryptographically and
          with Payfast before activating Premium, and we retain a limited payment record as described in this
          policy. Payfast settles card payments in South African rand. Premium is a once-off payment that unlocks
          Premium on your account permanently, and Linkhub does not set up a recurring debit order or auto-renewal
          with Payfast.
        </p>
      </section>

      <section id="sharing">
        <h2>7. Processors and when we share information</h2>
        <p>We keep sharing to what is needed to run Linkhub:</p>
        <ul>
          <li>
            <strong>Hosting and delivery:</strong> Vercel hosts the application and delivers pages, and processes
            technical request data to do so.
          </li>
          <li>
            <strong>Database hosting:</strong> Turso (libSQL) stores account, link, analytics and payment records on
            our behalf. In local development, data is stored in a local database file instead.
          </li>
          <li>
            <strong>Payments:</strong> Payfast processes Premium payments as an independent payment provider.
          </li>
          <li>
            <strong>Professional advisers and authorities:</strong> we may disclose information if required by law,
            court order or a lawful regulator request, or where necessary to establish, exercise or defend legal
            claims or protect the safety and security of Linkhub, our users or the public.
          </li>
          <li>
            <strong>Business changes:</strong> if Linkhub is involved in a merger, acquisition, financing or sale of
            assets, information may be transferred as part of that transaction, subject to appropriate
            confidentiality.
          </li>
        </ul>
        <p>
          We require service providers to process personal information only for the purposes we specify and to
          apply appropriate security safeguards. We do not sell personal information or share it for cross-context
          behavioural advertising.
        </p>
      </section>

      <section id="retention">
        <h2>8. How long we keep data</h2>
        <ul>
          <li>
            <strong>Account and page data:</strong> kept while your account exists. When you delete your account, we
            delete your profile, links, email signups, analytics events, sessions and payment records from the active database.
          </li>
          <li>
            <strong>Email signups:</strong> kept until the page owner removes them or deletes their account, at which
            point they are deleted from the active database. Page owners can export their list at any time; an
            exported file is outside our control.
          </li>
          <li>
            <strong>Analytics events:</strong> kept while your account exists so your dashboard can show trend
            history, then deleted with your account. Events for a deleted link are deleted when the link is deleted.
          </li>
          <li>
            <strong>Rate-limit counters:</strong> expire after their short window and are cleared automatically;
            they contain only hashed identifiers.
          </li>
          <li>
            <strong>Backups and logs:</strong> hosting and backup logs may persist for a limited period under our
            providers&apos; retention settings before being rotated or deleted.
          </li>
          <li>
            <strong>Legal retention:</strong> we may keep limited records longer where the law requires it or to
            resolve a dispute, and we will restrict access to that data.
          </li>
        </ul>
      </section>

      <section id="security">
        <h2>9. How we protect data</h2>
        <p>We use technical and organisational safeguards that fit a service of this size, including:</p>
        <ul>
          <li>salted scrypt password hashing and hashed session tokens in HTTP-only, SameSite cookies;</li>
          <li>HTTPS in production, HSTS, strict Content Security Policy, frame blocking and nosniff headers;</li>
          <li>parameterised database queries, server-side input validation and strict URL checks;</li>
          <li>origin checks on state-changing requests and database-backed rate limits on sign-in, sign-up and payments;</li>
          <li>cryptographic signature checks, amount checks and server confirmation for Payfast notifications; and</li>
          <li>least-privilege access to production credentials, which are stored as environment secrets rather than in code.</li>
        </ul>
        <p>
          No method of transmission or storage is completely secure. If we become aware of a security compromise
          affecting personal information, we will investigate, take reasonable steps to contain it and notify
          affected users and regulators where the law requires.
        </p>
      </section>

      <section id="rights">
        <h2>10. Your privacy rights</h2>
        <p>Subject to applicable law, you have the right to:</p>
        <ul>
          <li>
            <strong>Access and export</strong> a copy of your personal information — use “Export my data” in
            Settings, or email us;
          </li>
          <li>
            <strong>Correct</strong> inaccurate information — most details can be edited in Settings;
          </li>
          <li>
            <strong>Delete</strong> your account and associated data — use “Delete account” in Settings;
          </li>
          <li>
            <strong>Object to or restrict</strong> processing based on legitimate interests, or withdraw consent
            where processing relies on consent;
          </li>
          <li>
            <strong>Data portability</strong> — receive your data in a structured, commonly used format; and
          </li>
          <li>
            <strong>Complain</strong> to a supervisory authority. In South Africa this is the Information Regulator
            (JD House, 27 Stiemens Street, Braamfontein, Johannesburg; complaints.IR@justice.gov.za; +27 10 023
            5200). If you live elsewhere, you may contact your local data protection authority.
          </li>
        </ul>
        <p>
          To protect your account, we may ask you to verify your identity or sign in before acting on a request. We
          aim to respond within 30 days or sooner where the law requires.
        </p>
      </section>

      <section id="children">
        <h2>11. Children</h2>
        <p>
          Linkhub is intended for people aged 18 and older. We do not knowingly collect personal information from
          children. If you believe a child has created an account, email us at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we will take reasonable steps to delete it.
        </p>
      </section>

      <section id="transfers">
        <h2>12. International transfers</h2>
        <p>
          Linkhub and our providers may process and store information in South Africa and in other countries where
          Vercel, Turso or Payfast operate infrastructure. Where personal information leaves South Africa, we rely
          on appropriate safeguards required by POPIA, such as contractual protections and requiring a comparable
          level of protection.
        </p>
      </section>

      <section id="changes">
        <h2>13. Changes to this policy</h2>
        <p>
          We may update this policy as Linkhub changes or the law changes. We will revise the effective date above
          and, for material changes, take reasonable steps to let account holders know (for example by a notice in
          the dashboard or by email) before the change takes effect. Continuing to use the Service after an update
          means you accept the revised policy.
        </p>
      </section>

      <section id="contact">
        <h2>14. Contact us</h2>
        <p>
          For questions, requests or complaints about privacy at Linkhub, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We will acknowledge your request and explain
          what happens next. You also have the right to approach the Information Regulator using the details in
          section 10.
        </p>
      </section>
    </LegalShell>
  );
}
