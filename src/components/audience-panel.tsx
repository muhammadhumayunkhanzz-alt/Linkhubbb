"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Download,
  ExternalLink,
  Inbox,
  LoaderCircle,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { ApiClientError, apiFetch } from "@/lib/client";
import { EMAIL_HEADLINE_MAX } from "@/lib/options";
import { PREMIUM_PRICE_LABEL } from "@/lib/site";
import { EmailSignupForm } from "./email-signup-form";
import { useToast } from "./toast";

export interface LeadRow {
  id: string;
  email: string;
  createdAt: number;
}

export interface LeadSummaryRow {
  total: number;
  last7Days: number;
  last30Days: number;
  latestAt: number | null;
}

const DAY = 24 * 60 * 60 * 1000;
const PREVIEW_FALLBACK = "Get occasional updates by email";

function formatSignupDate(value: number): string {
  return new Date(value).toLocaleString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Johannesburg",
  });
}

const SAMPLE_ROWS = [
  { email: "thandi@example.com", when: "Just now" },
  { email: "sipho.k@example.com", when: "Yesterday" },
  { email: "emma@example.com", when: "3 days ago" },
];

function LockedAudience({ username }: { username: string }) {
  return (
    <>
      <section className="panel audience-locked" aria-labelledby="audience-locked-title">
        <div className="audience-locked-copy">
          <p className="eyebrow">
            <Sparkles size={14} aria-hidden="true" /> Premium feature
          </p>
          <h2 id="audience-locked-title">Your visitors, in a list you own.</h2>
          <p>
            Add a clean signup box under your links. Visitors leave their email, every signup lands here with a
            date, and you can export the whole list as a CSV file whenever you like.
          </p>
          <ul className="feature-checks">
            <li>
              <span aria-hidden="true"><Check size={14} /></span>Collect emails right on your public page
            </li>
            <li>
              <span aria-hidden="true"><Check size={14} /></span>See every signup with its date and time
            </li>
            <li>
              <span aria-hidden="true"><Check size={14} /></span>Export your list as CSV — yours to keep
            </li>
            <li>
              <span aria-hidden="true"><Check size={14} /></span>No monthly fee — {PREMIUM_PRICE_LABEL} once, yours for good
            </li>
          </ul>
          <div className="audience-locked-actions">
            <Link href="/dashboard/billing" className="btn btn-primary nowrap">
              Unlock email signups <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <span className="field-hint">One once-off payment of {PREMIUM_PRICE_LABEL} with Payfast.</span>
          </div>
        </div>

        <div className="audience-mock" aria-hidden="true">
          <div className="audience-mock-head">
            <span className="plan-badge is-premium">Premium</span>
            <span>Example list</span>
          </div>
          <ul className="audience-mock-list">
            {SAMPLE_ROWS.map((row) => (
              <li key={row.email}>
                <span className="audience-mock-avatar">{row.email.slice(0, 1).toUpperCase()}</span>
                <span className="audience-mock-email">{row.email}</span>
                <span className="audience-mock-when">{row.when}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="panel" aria-labelledby="audience-preview-title">
        <div className="panel-head">
          <div>
            <h2 id="audience-preview-title">What visitors see</h2>
            <p className="panel-sub">The signup box sits under your links and matches your page theme.</p>
          </div>
        </div>
        <div className="audience-preview profile-shell is-preview" data-theme="midnight">
          <EmailSignupForm username={username} headline={PREVIEW_FALLBACK} preview />
        </div>
      </section>
    </>
  );
}

export function AudiencePanel({
  isPremium,
  username,
  theme,
  initialSettings,
  initialLeads,
  initialSummary,
}: {
  isPremium: boolean;
  username: string;
  theme: "cobalt" | "paper" | "frost" | "midnight";
  initialSettings: { collectEmails: boolean; emailHeadline: string };
  initialLeads: LeadRow[];
  initialSummary: LeadSummaryRow;
}) {
  const router = useRouter();
  const { notify } = useToast();
  const [collectEmails, setCollectEmails] = useState(initialSettings.collectEmails);
  const [headline, setHeadline] = useState(initialSettings.emailHeadline);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [leads, setLeads] = useState(initialLeads);
  const [summary, setSummary] = useState(initialSummary);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  if (!isPremium) return <LockedAudience username={username} />;

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError("");
    setSaving(true);
    try {
      const trimmed = headline.trim();
      await apiFetch("/api/leads/settings", {
        method: "PATCH",
        body: { collectEmails, emailHeadline: trimmed },
      });
      setHeadline(trimmed);
      notify(collectEmails ? "Signup box saved and live on your page." : "Signup box saved. It is hidden for now.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof ApiClientError ? caught.message : "Could not save the signup box.");
    } finally {
      setSaving(false);
    }
  }

  async function removeLead(lead: LeadRow) {
    if (deletingId) return;
    setDeletingId(lead.id);
    try {
      await apiFetch(`/api/leads/${encodeURIComponent(lead.id)}`, { method: "DELETE" });
      const remaining = leads.filter((item) => item.id !== lead.id);
      setLeads(remaining);
      setSummary((current) => {
        const now = Date.now();
        return {
          total: Math.max(0, current.total - 1),
          last7Days: lead.createdAt >= now - 7 * DAY ? Math.max(0, current.last7Days - 1) : current.last7Days,
          last30Days: lead.createdAt >= now - 30 * DAY ? Math.max(0, current.last30Days - 1) : current.last30Days,
          latestAt: remaining[0]?.createdAt ?? null,
        };
      });
      notify("Signup removed.");
    } catch (caught) {
      notify(caught instanceof ApiClientError ? caught.message : "Could not remove that signup.", "error");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <section className="stat-grid" aria-label="Email signup totals">
        <article className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon">
              <Inbox size={19} aria-hidden="true" />
            </span>
            <span className="stat-label">Total signups</span>
          </div>
          <strong className="stat-value">{summary.total.toLocaleString("en-ZA")}</strong>
          <span className="stat-note">All time</span>
        </article>
        <article className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon">
              <UserPlus size={19} aria-hidden="true" />
            </span>
            <span className="stat-label">New in 7 days</span>
          </div>
          <strong className="stat-value">{summary.last7Days.toLocaleString("en-ZA")}</strong>
          <span className="stat-note">Last 7 days</span>
        </article>
        <article className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon">
              <Users size={19} aria-hidden="true" />
            </span>
            <span className="stat-label">New in 30 days</span>
          </div>
          <strong className="stat-value">{summary.last30Days.toLocaleString("en-ZA")}</strong>
          <span className="stat-note">
            {summary.latestAt ? `Latest ${formatSignupDate(summary.latestAt)}` : "Last 30 days"}
          </span>
        </article>
      </section>

      <div className="dash-two-col">
        <section className="panel" aria-labelledby="audience-signup-box-title">
          <div className="panel-head">
            <div>
              <h2 id="audience-signup-box-title">Signup box</h2>
              <p className="panel-sub">Turn the email signup box on or off and write its heading.</p>
            </div>
          </div>
          <form className="settings-form" onSubmit={saveSettings} noValidate>
            {error ? (
              <div className="form-alert" role="alert">
                {error}
              </div>
            ) : null}

            <label className="check-row check-row-boxed">
              <input
                id="audience-collect"
                type="checkbox"
                checked={collectEmails}
                onChange={(event) => setCollectEmails(event.target.checked)}
              />
              <span>
                <strong>Show the email signup box on my page</strong>
                <small>Visitors can leave their email under your links. You can switch it off at any time.</small>
              </span>
            </label>

            <div className="field">
              <label htmlFor="audience-headline">
                Signup headline <span className="label-optional">{headline.length}/{EMAIL_HEADLINE_MAX}</span>
              </label>
              <input
                id="audience-headline"
                value={headline}
                maxLength={EMAIL_HEADLINE_MAX}
                placeholder={PREVIEW_FALLBACK}
                onChange={(event) => setHeadline(event.target.value)}
              />
              <p className="field-hint">Keep it short and specific, like “Get new dates and drops by email”.</p>
            </div>

            <button type="submit" className="btn btn-primary nowrap" disabled={saving}>
              {saving ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : null}
              Save signup box
            </button>
          </form>
        </section>

        <section className="panel" aria-labelledby="audience-live-preview-title">
          <div className="panel-head">
            <div>
              <h2 id="audience-live-preview-title">Live preview</h2>
              <p className="panel-sub">How the signup box looks on your page right now.</p>
            </div>
          </div>
          <div className="audience-preview profile-shell is-preview" data-theme={theme}>
            <EmailSignupForm username={username} headline={headline.trim() || PREVIEW_FALLBACK} preview />
          </div>
          {!collectEmails ? (
            <p className="field-hint audience-preview-note">Currently hidden — turn the signup box on and save to show it on your page.</p>
          ) : null}
        </section>
      </div>

      <section className="panel" aria-labelledby="audience-leads-title">
        <div className="panel-head">
          <div>
            <h2 id="audience-leads-title">Email signups</h2>
            <p className="panel-sub">Everyone who has signed up through your page, newest first.</p>
          </div>
          <div className="panel-head-actions">
            <a href="/api/leads/export" className="btn btn-secondary btn-sm nowrap" download>
              <Download size={16} aria-hidden="true" /> Export CSV
            </a>
            <Link href={`/u/${username}`} target="_blank" className="btn btn-ghost btn-sm nowrap">
              View page <ExternalLink size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {leads.length ? (
          <div className="table-scroll">
            <table className="pay-table leads-table">
              <thead>
                <tr>
                  <th scope="col">Email</th>
                  <th scope="col">Signed up</th>
                  <th scope="col">
                    <span className="sr-only">Remove</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id}>
                    <td className="lead-email">{lead.email}</td>
                    <td className="lead-date">{formatSignupDate(lead.createdAt)}</td>
                    <td className="lead-actions">
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        aria-label={`Delete ${lead.email}`}
                        title="Remove signup"
                        onClick={() => removeLead(lead)}
                        disabled={deletingId === lead.id}
                      >
                        {deletingId === lead.id ? (
                          <LoaderCircle size={17} className="spin" aria-hidden="true" />
                        ) : (
                          <Trash2 size={17} aria-hidden="true" />
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="panel-empty">
            <span className="panel-empty-icon">
              <Inbox size={22} aria-hidden="true" />
            </span>
            <strong>No signups yet</strong>
            <p>
              {collectEmails
                ? "Your signup box is live. New emails will appear here as soon as visitors subscribe."
                : "Turn on the signup box above, save, and share your page. New emails will appear here."}
            </p>
            <Link href={`/u/${username}`} target="_blank" className="btn btn-secondary btn-sm nowrap">
              Open my page <ExternalLink size={15} aria-hidden="true" />
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
