import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  ExternalLink,
  Eye,
  Link2,
  MousePointerClick,
  QrCode,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { PlanBadge } from "@/components/plan-status";
import { ShareButton } from "@/components/share-button";
import { TrendChart } from "@/components/trend-chart";
import { getAnalytics } from "@/lib/analytics";
import { requireUser } from "@/lib/auth";
import { isLinkLive, listLinks } from "@/lib/links";
import { FREE_LINK_LIMIT, PREMIUM_PRICE_LABEL, profilePath, profileUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Overview" };
export const dynamic = "force-dynamic";

type PageProps = { searchParams: Promise<{ welcome?: string }> };

export default async function DashboardOverviewPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const user = await requireUser();
  const [links, stats] = await Promise.all([listLinks(user.id), getAnalytics(user.id, 30)]);

  const liveLinks = links.filter((link) => isLinkLive(link));
  const shareUrl = profileUrl(user.username);
  const displayUrl = shareUrl.replace(/^https?:\/\//, "");
  const firstName = user.name.trim().split(/\s+/)[0] || "there";
  const setupSteps = [
    {
      done: Boolean(user.bio),
      title: "Write a short bio",
      body: "Tell visitors who you are in one line.",
      href: "/dashboard/settings",
      cta: "Edit profile",
    },
    {
      done: liveLinks.length >= 1,
      title: "Add your first live link",
      body: "Paste a destination, give it a title and pick an icon.",
      href: "/dashboard/links",
      cta: "Add a link",
    },
    {
      done: liveLinks.length >= 3,
      title: "Add at least three links",
      body: "Give visitors a few clear next steps.",
      href: "/dashboard/links",
      cta: "Manage links",
    },
    {
      done: user.isPublished && user.isIndexable,
      title: "Publish and allow search indexing",
      body: "Go live and let Google find your page.",
      href: "/dashboard/settings",
      cta: "Page settings",
    },
  ];
  const completedSteps = setupSteps.filter((step) => step.done).length;
  const showChecklist = completedSteps < setupSteps.length || params.welcome === "1";

  const clickedLinks = stats.topLinks.filter((link) => link.clicks > 0).slice(0, 4);
  const maxClicks = Math.max(1, ...clickedLinks.map((link) => link.clicks));

  return (
    <>
      {params.welcome === "1" ? (
        <div className="welcome-banner" role="status">
          <span className="welcome-icon">
            <Sparkles size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>Welcome to Linkhub, {firstName}. Your page is live!</strong>
            <p>Copy your link, add your first destination and share it wherever people already find you.</p>
          </div>
        </div>
      ) : null}

      <header className="page-head">
        <div className="page-head-copy">
          <p className="eyebrow">Overview</p>
          <h1>Welcome back, {firstName}.</h1>
          <p className="page-head-desc">Here is how your page is doing over the last 30 days.</p>
        </div>
        <div className="page-head-actions">
          <PlanBadge plan={user.plan} />
        </div>
      </header>

      {/* Share bar */}
      <section className="share-bar" aria-label="Your public link">
        <div className="share-bar-url">
          <span className="share-bar-mark" aria-hidden="true">
            L
          </span>
          <div>
            <small>Your public page</small>
            <strong title={shareUrl}>{displayUrl}</strong>
          </div>
        </div>
        <div className="share-bar-actions">
          <CopyButton value={shareUrl} label="Copy link" className="btn btn-primary btn-sm nowrap" />
          <ShareButton url={shareUrl} title={`${user.name} on Linkhub`} label="Share" />
          <Link href={profilePath(user.username)} target="_blank" className="btn btn-secondary btn-sm nowrap">
            View page <ExternalLink size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="stat-grid" aria-label="Last 30 days">
        <article className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon">
              <Eye size={19} aria-hidden="true" />
            </span>
            <span className="stat-label">Page views</span>
          </div>
          <strong className="stat-value">{stats.views.toLocaleString("en-ZA")}</strong>
          <span className="stat-note">Last 30 days</span>
        </article>
        <article className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon">
              <MousePointerClick size={19} aria-hidden="true" />
            </span>
            <span className="stat-label">Link clicks</span>
          </div>
          <strong className="stat-value">{stats.clicks.toLocaleString("en-ZA")}</strong>
          <span className="stat-note">Last 30 days</span>
        </article>
        <article className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon">
              <TrendingUp size={19} aria-hidden="true" />
            </span>
            <span className="stat-label">Click-through rate</span>
          </div>
          <strong className="stat-value">{stats.ctr}%</strong>
          <span className="stat-note">Clicks ÷ views</span>
        </article>
        <article className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon">
              <Link2 size={19} aria-hidden="true" />
            </span>
            <span className="stat-label">Live links</span>
          </div>
          <strong className="stat-value">
            {liveLinks.length}
            <small> / {user.plan === "premium" ? "500" : FREE_LINK_LIMIT}</small>
          </strong>
          <span className="stat-note">{links.length - liveLinks.length} paused or scheduled</span>
        </article>
      </section>

      {showChecklist ? (
        <section className="panel setup-panel" aria-labelledby="setup-title">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Quick start</p>
              <h2 id="setup-title">Make your page unmistakably yours</h2>
            </div>
            <span className="setup-progress-label">
              {completedSteps} of {setupSteps.length} done
            </span>
          </div>
          <div className="setup-progress" aria-hidden="true">
            <span style={{ width: `${(completedSteps / setupSteps.length) * 100}%` }} />
          </div>
          <ul className="setup-list">
            {setupSteps.map((step) => (
              <li key={step.title} className={step.done ? "is-done" : ""}>
                <span className="setup-check" aria-hidden="true">
                  {step.done ? <Check size={15} /> : null}
                </span>
                <div className="setup-copy">
                  <strong>{step.title}</strong>
                  <span>{step.done ? "Done — nicely played." : step.body}</span>
                </div>
                {!step.done ? (
                  <Link href={step.href} className="btn btn-secondary btn-sm nowrap">
                    {step.cta}
                  </Link>
                ) : (
                  <span className="setup-done-label">Complete</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="dash-two-col">
        <section className="panel chart-panel" aria-labelledby="perf-title">
          <div className="panel-head">
            <div>
              <h2 id="perf-title">Views &amp; clicks</h2>
              <p className="panel-sub">The last 30 days, in one glance.</p>
            </div>
            <Link href="/dashboard/analytics" className="btn btn-ghost btn-sm nowrap">
              <BarChart3 size={16} aria-hidden="true" /> Full analytics
            </Link>
          </div>
          <div className="chart-legend">
            <span>
              <i className="legend-dot legend-soft" /> Views
            </span>
            <span>
              <i className="legend-dot legend-strong" /> Clicks
            </span>
          </div>
          <TrendChart daily={stats.daily} />
        </section>

        <section className="panel top-links-panel" aria-labelledby="top-title">
          <div className="panel-head">
            <div>
              <h2 id="top-title">Top links</h2>
              <p className="panel-sub">Your most-clicked destinations in the last 30 days.</p>
            </div>
          </div>
          {clickedLinks.length ? (
            <ul className="top-link-list">
              {clickedLinks.map((link) => (
                <li key={link.id}>
                  <div className="top-link-row">
                    <strong>{link.title}</strong>
                    <span>{link.clicks} clicks</span>
                  </div>
                  <div className="top-link-bar" aria-hidden="true">
                    <span style={{ width: `${(link.clicks / maxClicks) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="panel-empty">
              <span className="panel-empty-icon">
                <BarChart3 size={22} aria-hidden="true" />
              </span>
              <strong>No clicks yet</strong>
              <p>Share your link and real click data will appear here as visitors arrive.</p>
              <Link href="/dashboard/links" className="btn btn-secondary btn-sm nowrap">
                Manage links <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>
      </div>

      <div className="dash-two-col">
        <section className="panel qr-panel" aria-labelledby="qr-title">
          <div className="qr-preview">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/qr/${user.username}`}
              alt={`QR code that opens ${displayUrl}`}
              width={164}
              height={164}
              loading="lazy"
            />
          </div>
          <div className="qr-copy">
            <p className="eyebrow">
              <QrCode size={14} aria-hidden="true" /> Share anywhere
            </p>
            <h2 id="qr-title">Your page, one scan away.</h2>
            <p>Put this QR code on packaging, menus, flyers or your next slide deck.</p>
            <div className="qr-actions">
              <a
                href={`/api/qr/${user.username}`}
                download={`linkhub-${user.username}-qr.svg`}
                className="btn btn-primary btn-sm nowrap"
              >
                Download SVG
              </a>
              <CopyButton value={shareUrl} label="Copy link" />
            </div>
          </div>
        </section>

        {user.plan === "free" ? (
          <section className="panel upgrade-panel" aria-labelledby="upgrade-title">
            <p className="eyebrow eyebrow-light">
              <Sparkles size={14} aria-hidden="true" /> Linkhub Premium
            </p>
            <h2 id="upgrade-title">Turn visitors into an email list — and make the page truly yours.</h2>
            <p>
              A single {PREMIUM_PRICE_LABEL} payment unlocks an email signup box with CSV export, 500 links, Paper,
              Ink and Noir themes, extra layouts and link scheduling — for good. No subscription.
            </p>
            <Link href="/dashboard/billing" className="btn btn-light btn-sm nowrap">
              See Premium <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </section>
        ) : (
          <section className="panel upgrade-panel upgrade-panel-active" aria-labelledby="premium-title">
            <p className="eyebrow eyebrow-light">
              <Sparkles size={14} aria-hidden="true" /> Premium active
            </p>
            <h2 id="premium-title">Premium is unlocked for good.</h2>
            <p>Every Premium feature is yours on this account. There is nothing to renew and nothing to cancel.</p>
            <div className="upgrade-actions">
              <Link href="/dashboard/audience" className="btn btn-light btn-sm nowrap">
                View audience <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/dashboard/billing" className="btn btn-on-dark-ghost btn-sm nowrap">
                Manage billing
              </Link>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
