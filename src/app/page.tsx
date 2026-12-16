import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Check,
  Clock,
  Globe2,
  Palette,
  QrCode,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { KindIcon } from "@/components/kind-icon";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { FAQS } from "@/lib/options";
import { CONTACT_EMAIL, FREE_LINK_LIMIT, PREMIUM_PRICE_LABEL, SITE_DESCRIPTION, SITE_NAME, getBaseUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Linkhub — One link. Your whole world." },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

const PREMIUM_FEATURES = [
  `Up to 500 links instead of ${FREE_LINK_LIMIT}`,
  "Paper, Ink and Noir page themes",
  "Pill and outline buttons, grid and spotlight layouts",
  "Email signup box — collect visitor emails and export them as CSV",
  "Link scheduling with start and end times",
  "Option to hide the “Made with Linkhub” badge",
  "One payment, yours for good — no subscription",
];

const FEATURE_CARDS = [
  {
    icon: Globe2,
    title: "Built to be found",
    body: "Server-rendered pages, clean metadata, social cards, structured data, sitemap and per-page SEO controls.",
  },
  {
    icon: QrCode,
    title: "A QR code, ready to go",
    body: "Every page gets a crisp, downloadable QR code for menus, packaging, business cards and event screens.",
  },
  {
    icon: Palette,
    title: "Looks like you",
    body: "Start with crisp Mono. Unlock Paper, Ink and Noir looks with a single once-off upgrade.",
  },
  {
    icon: ShieldCheck,
    title: "Safe by design",
    body: "Hashed passwords, hashed sessions, rate limits, strict input checks, CSP and verified Payfast callbacks.",
  },
];

const USE_CASES = [
  { title: "Creators", body: "Put every platform, brand deal and newsletter behind one link." },
  { title: "Small shops", body: "Send shoppers to your store, catalogue, WhatsApp and directions." },
  { title: "Musicians", body: "Share releases, videos, gig tickets and bookings from one stage." },
  { title: "Developers", body: "Point people to your portfolio, GitHub, writing and talks." },
  { title: "Coaches & speakers", body: "Book calls, share resources and grow your mailing list." },
  { title: "Restaurants", body: "Menus, reservations, reviews and socials — one scan away." },
];

const MOCK_LINKS = [
  { kind: "store" as const, title: "Shop the latest ceramic drop" },
  { kind: "youtube" as const, title: "Watch the studio tour" },
  { kind: "booking" as const, title: "Book a weekend workshop" },
  { kind: "mail" as const, title: "Join my Sunday newsletter" },
];

export default async function HomePage() {
  const user = await getCurrentUser().catch(() => null);
  const baseUrl = getBaseUrl();

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME,
      url: baseUrl,
      logo: `${baseUrl}/icon.svg`,
      description: SITE_DESCRIPTION,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: baseUrl,
      inLanguage: "en-ZA",
      publisher: { "@type": "Organization", name: SITE_NAME, url: baseUrl },
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: SITE_NAME,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: baseUrl,
      description: SITE_DESCRIPTION,
      offers: [
        { "@type": "Offer", name: "Free plan", price: "0", priceCurrency: "USD" },
        {
          "@type": "Offer",
          name: "Linkhub Premium — once-off unlock",
          price: "4.99",
          priceCurrency: "USD",
          description: "One-time payment that unlocks Linkhub Premium permanently.",
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((faq) => ({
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

      <main id="main">
        {/* Hero */}
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">
                <Sparkles size={15} aria-hidden="true" />
                Your bio link, upgraded
              </p>
              <h1 className="hero-title">
                One link.
                <span className="hero-title-accent">Your whole world.</span>
              </h1>
              <p className="hero-lede">
                Linkhub turns your bio into a launchpad. Gather every link, share one memorable URL, and see what
                your audience actually clicks — free to start, Premium when you are ready.
              </p>
              <div className="hero-actions">
                <Link href={user ? "/dashboard" : "/signup"} className="btn btn-primary btn-lg nowrap">
                  {user ? "Open your dashboard" : "Claim your Linkhub"}
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link href="/pricing" className="btn btn-secondary btn-lg nowrap">
                  See pricing
                </Link>
              </div>
              <ul className="hero-points" aria-label="Plan highlights">
                <li>
                  <Check size={16} aria-hidden="true" /> Free forever plan
                </li>
                <li>
                  <Check size={16} aria-hidden="true" /> No card required
                </li>
                <li>
                  <Check size={16} aria-hidden="true" /> Live in two minutes
                </li>
              </ul>
            </div>

            <div className="hero-visual" aria-label="Example Linkhub page for Maya Chen">
              <div className="hv-shape hv-shape-one" aria-hidden="true" />
              <div className="hv-shape hv-shape-two" aria-hidden="true" />

              <div className="hv-profile">
                <div className="hv-cover">
                  <span className="hv-cover-pill">linkhubbb.vercel.app/u/maya</span>
                </div>
                <div className="hv-profile-body">
                  <div className="hv-avatar">MC</div>
                  <div className="hv-name-row">
                    <strong>Maya Chen</strong>
                    <BadgeCheck size={18} aria-hidden="true" />
                  </div>
                  <p className="hv-role">Ceramicist · Designer · Workshop host</p>
                  <p className="hv-bio">I make small-batch ceramics and teach people to play with clay.</p>
                  <div className="hv-links">
                    {MOCK_LINKS.map((link, index) => (
                      <div key={link.title} className={`hv-link${index === 0 ? " is-featured" : ""}`}>
                        <span className="hv-link-icon">
                          <KindIcon kind={link.kind} size={17} />
                        </span>
                        <span>{link.title}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="hv-float hv-float-stats">
                <div className="hv-stats-head">
                  <span className="hv-stats-icon">
                    <TrendingUp size={15} aria-hidden="true" />
                  </span>
                  <div>
                    <small>Link clicks</small>
                    <strong>1,284</strong>
                  </div>
                  <span className="hv-trend">+38%</span>
                </div>
                <svg viewBox="0 0 180 48" className="hv-spark" role="img" aria-label="Clicks trending upward">
                  <path
                    d="M2 40 L24 34 L44 36 L64 26 L86 29 L108 18 L130 21 L152 10 L178 5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="178" cy="5" r="4.5" fill="currentColor" />
                </svg>
              </div>

              <div className="hv-float hv-float-url">
                <span className="hv-url-mark">L</span>
                <div>
                  <small>Your page is live</small>
                  <strong>linkhubbb.vercel.app/u/maya</strong>
                </div>
                <span className="hv-live-dot" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>

        {/* Value strip */}
        <section className="value-strip" aria-label="Linkhub at a glance">
          <div className="container value-strip-grid">
            <div>
              <strong>06</strong>
              <span>free links, no card needed</span>
            </div>
            <div>
              <strong>90 days</strong>
              <span>of click insights, free</span>
            </div>
            <div>
              <strong>1 scan</strong>
              <span>with a built-in QR code</span>
            </div>
            <div>
              <strong>{PREMIUM_PRICE_LABEL}</strong>
              <span>once-off Premium, yours for good</span>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="section features-section">
          <div className="container">
            <div className="section-heading section-heading-center">
              <p className="eyebrow">Everything you need</p>
              <h2>A tiny page that does a lot.</h2>
              <p>
                Everything required to launch a polished bio link page is here. No plugins, no clutter and no
                mystery fees.
              </p>
            </div>

            <div className="feature-grid">
              <article className="feature-card feature-wide feature-primary">
                <div className="feature-copy">
                  <span className="feature-icon feature-icon-light">
                    <Zap size={21} aria-hidden="true" />
                  </span>
                  <h3>Every link. One composed page.</h3>
                  <p>
                    Add socials, videos, shops, bookings, documents and more. Reorder with a click, switch links
                    on or off, and schedule them on Premium.
                  </p>
                  <Link href="/signup" className="btn btn-light btn-sm nowrap">
                    Start building free <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
                <div className="feature-editor" aria-hidden="true">
                  <div className="fe-row">
                    <span className="fe-grip">⋮⋮</span>
                    <span className="fe-icon">
                      <KindIcon kind="store" size={16} />
                    </span>
                    <span className="fe-title">Shop the latest drop</span>
                    <span className="fe-toggle is-on" />
                  </div>
                  <div className="fe-row">
                    <span className="fe-grip">⋮⋮</span>
                    <span className="fe-icon">
                      <KindIcon kind="youtube" size={16} />
                    </span>
                    <span className="fe-title">Watch the studio tour</span>
                    <span className="fe-toggle is-on" />
                  </div>
                  <div className="fe-row">
                    <span className="fe-grip">⋮⋮</span>
                    <span className="fe-icon">
                      <KindIcon kind="booking" size={16} />
                    </span>
                    <span className="fe-title">Book a workshop</span>
                    <span className="fe-toggle is-on" />
                  </div>
                  <div className="fe-row fe-row-add">
                    <span className="fe-plus">+</span>
                    <span>Add a new link</span>
                  </div>
                </div>
              </article>

              <article className="feature-card feature-analytics">
                <span className="feature-icon">
                  <BarChart3 size={21} aria-hidden="true" />
                </span>
                <h3>Know what works</h3>
                <p>Views, clicks and click-through rate in one clean chart. Spot your best link in seconds.</p>
                <div className="feature-bars" aria-hidden="true">
                  {[34, 52, 44, 66, 58, 82, 94].map((height, index) => (
                    <div key={height} className="fb-col">
                      <span style={{ height: `${Math.max(12, height - 14)}%` }} />
                      <span className="fb-strong" style={{ height: `${height}%` }} />
                    </div>
                  ))}
                </div>
                <div className="feature-chart-legend">
                  <span>
                    <i className="legend-dot legend-soft" /> Views
                  </span>
                  <span>
                    <i className="legend-dot legend-strong" /> Clicks
                  </span>
                  <strong>CTR 18.4%</strong>
                </div>
              </article>

              {FEATURE_CARDS.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <article key={feature.title} className="feature-card">
                    <span className="feature-icon">
                      <Icon size={21} aria-hidden="true" />
                    </span>
                    <h3>{feature.title}</h3>
                    <p>{feature.body}</p>
                    {feature.title === "Built to be found" ? (
                      <div className="serp-card" aria-hidden="true">
                        <div className="serp-url">
                          <span className="serp-favicon">L</span>
                          <span>
                            linkhubbb.vercel.app <em>› u › maya</em>
                          </span>
                        </div>
                        <div className="serp-title">Maya Chen — Ceramicist & workshop host</div>
                        <div className="serp-desc">
                          Shop small-batch ceramics, watch the studio tour and book a weekend workshop.
                        </div>
                      </div>
                    ) : null}
                    {feature.title === "A QR code, ready to go" ? (
                      <div className="qr-art" aria-hidden="true">
                        <QrCode size={92} strokeWidth={1.4} />
                        <span>Download as SVG</span>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Use cases */}
        <section className="section usecases-section">
          <div className="container">
            <div className="section-heading">
              <p className="eyebrow">Made for real people</p>
              <h2>If you have something worth clicking, it belongs here.</h2>
            </div>
            <div className="usecase-grid">
              {USE_CASES.map((item, index) => (
                <article key={item.title} className="usecase-card">
                  <span className="usecase-number">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="section how-section">
          <div className="container">
            <div className="how-grid">
              <div className="how-intro">
                <p className="eyebrow eyebrow-light">Three steps, two minutes</p>
                <h2>From idea to “link in bio” before your coffee cools.</h2>
                <p>No design skills needed. No code. Just pick, paste and publish.</p>
                <Link href="/signup" className="btn btn-light btn-lg nowrap">
                  Create your page <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
              <ol className="how-steps">
                <li>
                  <span className="how-num">1</span>
                  <div>
                    <h3>Claim your username</h3>
                    <p>Sign up with an email and choose the handle people will remember.</p>
                  </div>
                </li>
                <li>
                  <span className="how-num">2</span>
                  <div>
                    <h3>Paste your links</h3>
                    <p>Add a title and destination, pick an icon, then drag the order into shape.</p>
                  </div>
                </li>
                <li>
                  <span className="how-num">3</span>
                  <div>
                    <h3>Share one URL</h3>
                    <p>Drop it in your bios, print the QR code, and watch the clicks come in.</p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* Premium */}
        <section id="premium" className="section premium-section">
          <div className="container">
            <div className="premium-panel">
              <div className="premium-copy">
                <p className="eyebrow">
                  <Sparkles size={15} aria-hidden="true" /> Linkhub Premium
                </p>
                <h2>More room. More reach. More you.</h2>
                <p className="premium-lede">
                  One payment unlocks the full toolkit for good — including an email signup box that turns visitors
                  into a list you own. Pay once with Payfast and keep every Premium feature for as long as your page
                  exists. No subscription and no surprise charges.
                </p>
                <div className="premium-price-row">
                  <span className="premium-price">{PREMIUM_PRICE_LABEL}</span>
                  <span className="premium-per">
                    once-off
                    <small>one payment · yours for good</small>
                  </span>
                </div>
                <div className="premium-actions">
                  <Link href={user ? "/dashboard/billing" : "/signup"} className="btn btn-light btn-lg nowrap">
                    {user ? "Get Premium" : "Start free, then upgrade"}
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                  <Link href="/pricing" className="btn btn-on-dark-ghost btn-lg nowrap">
                    Compare plans
                  </Link>
                </div>
              </div>
              <ul className="premium-list">
                {PREMIUM_FEATURES.map((feature) => (
                  <li key={feature}>
                    <span className="premium-check">
                      <Check size={14} aria-hidden="true" />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="section faq-section">
          <div className="container faq-layout">
            <div className="faq-intro">
              <p className="eyebrow">Good questions</p>
              <h2>Everything else you might be wondering.</h2>
              <p>
                Still unsure? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and a human will get
                back to you.
              </p>
            </div>
            <div className="faq-list">
              {FAQS.map((faq, index) => (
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

        {/* Final CTA */}
        <section className="section final-cta-section">
          <div className="container">
            <div className="final-cta">
              <div className="final-cta-art" aria-hidden="true">
                <span className="fca-card fca-card-one">@yourname</span>
                <span className="fca-card fca-card-two">linkhubbb.vercel.app/u/yourname</span>
                <span className="fca-card fca-card-three">
                  <Clock size={15} /> Live in 2 minutes
                </span>
              </div>
              <p className="eyebrow">Your next click starts here</p>
              <h2>Ready for a link that works harder than a bio?</h2>
              <p>Start free today — your page stays free forever. Upgrade once for {PREMIUM_PRICE_LABEL} whenever you want more room.</p>
              <div className="final-cta-actions">
                <Link href={user ? "/dashboard" : "/signup"} className="btn btn-primary btn-lg nowrap">
                  {user ? "Open your dashboard" : "Claim your Linkhub"}
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link href="/pricing" className="btn btn-secondary btn-lg nowrap">
                  See Premium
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
