import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3, Download, Eye, Globe2, MousePointerClick, TrendingUp } from "lucide-react";
import { PageHead, PlanBadge } from "@/components/plan-status";
import { TrendChart } from "@/components/trend-chart";
import { getAnalytics } from "@/lib/analytics";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Analytics" };
export const dynamic = "force-dynamic";

type PageProps = { searchParams: Promise<{ range?: string }> };

export default async function DashboardAnalyticsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const user = await requireUser();
  const requested = Number(params.range);
  const range = [7, 30, 90].includes(requested) ? requested : 30;
  const stats = await getAnalytics(user.id, range);

  const clicked = stats.topLinks.filter((link) => link.clicks > 0).slice(0, 8);
  const maxClicks = Math.max(1, ...clicked.map((link) => link.clicks));
  const totalSources = stats.sources.reduce((sum, item) => sum + item.clicks, 0);
  const maxSource = Math.max(1, ...stats.sources.map((item) => item.clicks));

  return (
    <>
      <PageHead
        eyebrow="Analytics"
        title="See what is working."
        description="Real views and clicks from your public page — no cookies, no third-party trackers."
        actions={<PlanBadge plan={user.plan} />}
      />

      <div className="range-row" role="tablist" aria-label="Date range">
        {[7, 30, 90].map((value) => (
          <Link
            key={value}
            href={`/dashboard/analytics?range=${value}`}
            className={`range-pill nowrap${range === value ? " is-active" : ""}`}
            aria-current={range === value ? "page" : undefined}
          >
            {value} days
          </Link>
        ))}
        <a href={`/api/analytics/export?range=${range}`} className="btn btn-secondary btn-sm nowrap range-export">
          <Download size={15} aria-hidden="true" /> Export CSV
        </a>
      </div>

      <section className="stat-grid" aria-label={`Last ${range} days`}>
        <article className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon"><Eye size={19} aria-hidden="true" /></span>
            <span className="stat-label">Page views</span>
          </div>
          <strong className="stat-value">{stats.views.toLocaleString("en-ZA")}</strong>
          <span className="stat-note">Last {range} days</span>
        </article>
        <article className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon"><MousePointerClick size={19} aria-hidden="true" /></span>
            <span className="stat-label">Link clicks</span>
          </div>
          <strong className="stat-value">{stats.clicks.toLocaleString("en-ZA")}</strong>
          <span className="stat-note">Last {range} days</span>
        </article>
        <article className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon"><TrendingUp size={19} aria-hidden="true" /></span>
            <span className="stat-label">Click-through rate</span>
          </div>
          <strong className="stat-value">{stats.ctr}%</strong>
          <span className="stat-note">Clicks ÷ views</span>
        </article>
      </section>

      <section className="panel chart-panel" aria-labelledby="trend-title">
        <div className="panel-head">
          <div>
            <h2 id="trend-title">Views &amp; clicks</h2>
            <p className="panel-sub">Daily totals over the last {range} days.</p>
          </div>
        </div>
        <div className="chart-legend">
          <span><i className="legend-dot legend-soft" /> Views</span>
          <span><i className="legend-dot legend-strong" /> Clicks</span>
        </div>
        <TrendChart daily={stats.daily} />
      </section>

      <div className="dash-two-col">
        <section className="panel top-links-panel" aria-labelledby="analytics-top-title">
          <div className="panel-head">
            <div>
              <h2 id="analytics-top-title">Top links</h2>
              <p className="panel-sub">Clicks per destination in this period.</p>
            </div>
          </div>
          {clicked.length ? (
            <ul className="top-link-list">
              {clicked.map((link) => (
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
              <span className="panel-empty-icon"><BarChart3 size={22} aria-hidden="true" /></span>
              <strong>No clicks in this period</strong>
              <p>Share your page and click data will appear here.</p>
              <Link href="/dashboard/links" className="btn btn-secondary btn-sm nowrap">
                Manage links <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>

        <section className="panel top-links-panel" aria-labelledby="sources-title">
          <div className="panel-head">
            <div>
              <h2 id="sources-title">Traffic sources</h2>
              <p className="panel-sub">Where your clicks came from.</p>
            </div>
          </div>
          {stats.sources.length ? (
            <ul className="top-link-list">
              {stats.sources.map((source) => (
                <li key={source.source}>
                  <div className="top-link-row">
                    <strong>{source.source}</strong>
                    <span>{source.clicks} · {Math.round((source.clicks / Math.max(1, totalSources)) * 100)}%</span>
                  </div>
                  <div className="top-link-bar" aria-hidden="true">
                    <span style={{ width: `${(source.clicks / maxSource) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="panel-empty">
              <span className="panel-empty-icon"><Globe2 size={22} aria-hidden="true" /></span>
              <strong>No referral data yet</strong>
              <p>When visitors arrive from social apps or search, their source shows up here.</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
