import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Minus, Sparkles } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { FAQS } from "@/lib/options";
import { CONTACT_EMAIL, FREE_LINK_LIMIT, PREMIUM_PRICE_LABEL, getBaseUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Start Linkhub free forever with six links and full analytics. Unlock Premium once for $4.99: an email signup box with CSV export, 500 links, monochrome themes, layouts, scheduling and more. One payment, yours for good.",
  alternates: { canonical: "/pricing" },
  openGraph: {
    title: "Linkhub Pricing — Free forever, Premium once for $4.99",
    description:
      "Compare the free Linkhub plan with a once-off Premium unlock: an email signup box, 500 links, extra themes and layouts, scheduling and badge removal.",
    url: "/pricing",
  },
};

const GROUPS: { title: string; rows: [string, boolean | string, boolean | string][] }[] = [
  {
    title: "Links & page",
    rows: [
      ["Public Linkhub page, free forever", true, true],
      ["Links on your page", String(FREE_LINK_LIMIT), "500"],
      ["Link icons, descriptions and reordering", true, true],
      ["Link scheduling (start and end time)", false, true],
      ["Hide the “Made with Linkhub” badge", false, true],
      ["QR code, copy link and native share", true, true],
    ],
  },
  {
    title: "Audience",
    rows: [
      ["Email signup box on your public page", false, true],
      ["Collect visitor emails in your dashboard", false, true],
      ["Export your email list as CSV", false, true],
      ["Built-in spam protection and duplicate handling", false, true],
    ],
  },
  {
    title: "Design & SEO",
    rows: [
      ["Mono theme", true, true],
      ["Paper, Ink and Noir themes", false, true],
      ["Rounded buttons", true, true],
      ["Pill and outline buttons", false, true],
      ["Grid and spotlight layouts", false, true],
      ["Custom SEO title and description", true, true],
      ["Server-rendered page, sitemap and structured data", true, true],
    ],
  },
  {
    title: "Analytics",
    rows: [
      ["Views, clicks and click-through rate", "7, 30 or 90 days", "7, 30 or 90 days"],
      ["Daily trend chart", true, true],
      ["Top links breakdown", true, true],
      ["Traffic sources", true, true],
      ["CSV export", true, true],
    ],
  },
  {
    title: "Account & privacy",
    rows: [
      ["Data export (JSON)", true, true],
      ["Delete account and data", true, true],
      ["Turn off search engine indexing", true, true],
    ],
  },
];

function PlanCell({ value, premium = false }: { value: boolean | string; premium?: boolean }) {
  if (value === true) {
    return (
      <span className={`plan-yes${premium ? " is-premium" : ""}`}>
        <Check size={17} aria-hidden="true" />
        <span className="sr-only">Included</span>
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="plan-no">
        <Minus size={17} aria-hidden="true" />
        <span className="sr-only">Not included</span>
      </span>
    );
  }
  return <span className={`plan-text${premium ? " is-premium" : ""}`}>{value}</span>;
}

export default async function PricingPage() {
  const user = await getCurrentUser().catch(() => null);
  const premiumCta = user ? "/dashboard/billing" : "/signup";
  const freeCta = user ? "/dashboard" : "/signup";
  const baseUrl = getBaseUrl();

  const faqSubset = FAQS.filter((faq) =>
    ["Is Linkhub free to use?", "What does Premium include?", "Does Premium renew or expire?", "How do payments work?"].includes(
      faq.question,
    ),
  );

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: "Linkhub Premium",
      description:
        "A once-off Linkhub Premium unlock with an email signup box and CSV export, up to 500 links, Paper, Ink and Noir themes, extra layouts, link scheduling and badge removal.",
      brand: { "@type": "Brand", name: "Linkhub" },
      offers: {
        "@type": "Offer",
        url: `${baseUrl}/pricing`,
        price: "4.99",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        description: "One-time payment. Yours for good. No subscription. Processed by Payfast.",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqSubset.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      <SiteHeader authed={Boolean(user)} />

      <main id="main" className="pricing-page">
        <section className="pricing-hero">
          <div className="container">
            <p className="eyebrow">
              <Sparkles size={15} aria-hidden="true" /> Simple pricing
            </p>
            <h1>Free to start. Premium when you want more room.</h1>
            <p className="pricing-hero-lede">
              Free forever, with full analytics included. Premium is a single once-off payment of{" "}
              {PREMIUM_PRICE_LABEL} — no subscription, no expiry, no hidden add-ons.
            </p>
          </div>
        </section>

        <section className="container pricing-cards" aria-label="Plans">
          <article className="price-card">
            <div className="price-card-head">
              <p className="price-plan-name">Free</p>
              <p className="price-amount">
                <strong>$0</strong>
                <span>forever</span>
              </p>
              <p className="price-desc">Everything you need to launch a clean, fast, findable bio link page.</p>
            </div>
            <Link href={freeCta} className="btn btn-secondary btn-lg btn-block nowrap">
              {user ? "Open your dashboard" : "Start free"}
            </Link>
            <ul className="price-feature-list">
              <li>
                <Check size={17} aria-hidden="true" /> One public Linkhub page
              </li>
              <li>
                <Check size={17} aria-hidden="true" /> Up to {FREE_LINK_LIMIT} links with icons and descriptions
              </li>
              <li>
                <Check size={17} aria-hidden="true" /> Your page stays live forever
              </li>
              <li>
                <Check size={17} aria-hidden="true" /> Analytics for 7, 30 or 90 days, with traffic sources and CSV export
              </li>
              <li>
                <Check size={17} aria-hidden="true" /> QR code, copy link and share
              </li>
              <li>
                <Check size={17} aria-hidden="true" /> Mono theme, rounded buttons, classic layout
              </li>
              <li>
                <Check size={17} aria-hidden="true" /> Custom SEO fields and indexing controls
              </li>
              <li>
                <Check size={17} aria-hidden="true" /> Data export and account deletion
              </li>
            </ul>
          </article>

          <article className="price-card price-card-premium">
            <div className="price-card-ribbon">Best value</div>
            <div className="price-card-head">
              <p className="price-plan-name">Premium</p>
              <p className="price-amount">
                <strong>{PREMIUM_PRICE_LABEL}</strong>
                <span>once-off</span>
              </p>
              <p className="price-desc">Collect emails, add more links and make the page properly yours — unlocked for good.</p>
            </div>
            <Link href={premiumCta} className="btn btn-light btn-lg btn-block nowrap">
              {user ? "Get Premium" : "Create an account to upgrade"}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <p className="price-card-note">One payment. Yours for good. Secure Payfast checkout.</p>
            <ul className="price-feature-list">
              <li>
                <Check size={17} aria-hidden="true" /> Everything in Free, plus:
              </li>
              <li>
                <Sparkles size={17} aria-hidden="true" /> Email signup box with CSV export
              </li>
              <li>
                <Sparkles size={17} aria-hidden="true" /> Up to 500 links
              </li>
              <li>
                <Sparkles size={17} aria-hidden="true" /> Paper, Ink and Noir themes
              </li>
              <li>
                <Sparkles size={17} aria-hidden="true" /> Pill and outline buttons, grid and spotlight layouts
              </li>
              <li>
                <Sparkles size={17} aria-hidden="true" /> Link scheduling with start and end times
              </li>
              <li>
                <Sparkles size={17} aria-hidden="true" /> Hide the Linkhub badge
              </li>
              <li>
                <Sparkles size={17} aria-hidden="true" /> One payment — stays unlocked for good
              </li>
            </ul>
          </article>
        </section>

        <section className="container pricing-note">
          <p>
            <strong>How payment works:</strong> Premium is a single once-off payment of {PREMIUM_PRICE_LABEL}. Payfast
            processes payments in South African rand (ZAR); the Payfast checkout shows the exact ZAR amount before
            you pay. Premium unlocks automatically once Payfast confirms your payment and never renews. See our{" "}
            <Link href="/refund-policy">Refund Policy</Link> for how refunds work. Questions? Email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        </section>

        <section className="section compare-section">
          <div className="container">
            <div className="section-heading section-heading-center">
              <p className="eyebrow">Side by side</p>
              <h2>Compare Free and Premium.</h2>
            </div>
            <div className="compare-wrap">
              <table className="compare-table">
                <caption className="sr-only">Feature comparison of Linkhub Free and Premium plans</caption>
                <thead>
                  <tr>
                    <th scope="col">Feature</th>
                    <th scope="col">Free</th>
                    <th scope="col" className="compare-premium-col">
                      Premium
                    </th>
                  </tr>
                </thead>
                {GROUPS.map((group) => (
                  <tbody key={group.title}>
                    <tr className="compare-group-row">
                      <th colSpan={3} scope="colgroup">
                        {group.title}
                      </th>
                    </tr>
                    {group.rows.map(([label, free, premium]) => (
                      <tr key={label}>
                        <th scope="row">{label}</th>
                        <td>
                          <PlanCell value={free} />
                        </td>
                        <td className="compare-premium-col">
                          <PlanCell value={premium} premium />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
          </div>
        </section>

        <section className="section pricing-faq">
          <div className="container faq-layout">
            <div className="faq-intro">
              <p className="eyebrow">Before you upgrade</p>
              <h2>Pricing questions, answered.</h2>
              <p>No fine print, no auto-renewal traps. If something is unclear, ask us.</p>
            </div>
            <div className="faq-list">
              {faqSubset.map((faq, index) => (
                <details key={faq.question} className="faq-item" open={index === 0}>
                  <summary>
                    <span>{faq.question}</span>
                    <span className="faq-plus" aria-hidden="true" />
                  </summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section final-cta-section">
          <div className="container">
            <div className="final-cta final-cta-compact">
              <h2>Start free. Upgrade only if you need more.</h2>
              <p>Your page can be live before your next meeting ends.</p>
              <div className="final-cta-actions">
                <Link href={freeCta} className="btn btn-primary btn-lg nowrap">
                  {user ? "Open your dashboard" : "Claim your Linkhub"}
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
