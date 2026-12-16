"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  CreditCard,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  Link2,
  LogOut,
  Settings,
  Sparkles,
} from "lucide-react";
import { apiFetch } from "@/lib/client";
import { Logo } from "./logo";

const NAV = [
  { href: "/dashboard", label: "Overview", shortLabel: "Home", icon: LayoutDashboard },
  { href: "/dashboard/links", label: "Links", shortLabel: "Links", icon: Link2 },
  { href: "/dashboard/analytics", label: "Analytics", shortLabel: "Stats", icon: BarChart3 },
  { href: "/dashboard/audience", label: "Audience", shortLabel: "Leads", icon: Inbox },
  { href: "/dashboard/billing", label: "Billing", shortLabel: "Plan", icon: CreditCard },
  { href: "/dashboard/settings", label: "Settings", shortLabel: "Settings", icon: Settings },
];

export interface DashboardUser {
  name: string;
  username: string;
  email: string;
  avatarUrl: string;
  plan: "free" | "premium";
  premiumUntil: number | null;
}

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardShell({ user, children }: { user: DashboardUser; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const publicPath = `/u/${user.username}`;

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Even if the request fails, send the user to the sign-in screen.
    }
    router.push("/login");
    router.refresh();
  }

  const initials = user.name.trim().slice(0, 1).toUpperCase() || "L";

  return (
    <div className="dash-app">
      <aside className="dash-sidebar" aria-label="Dashboard sidebar">
        <div className="dash-sidebar-head">
          <Logo href="/dashboard" light />
          <span className="dash-workspace">
            <span className="dash-workspace-dot" aria-hidden="true" /> Creator workspace
          </span>
        </div>

        <nav className="dash-nav" aria-label="Dashboard navigation">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`dash-nav-link${active ? " is-active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={19} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {user.plan === "free" ? (
          <div className="dash-promo">
            <span className="dash-promo-icon">
              <Sparkles size={17} aria-hidden="true" />
            </span>
            <strong>More room. More insight.</strong>
            <p>Premium is $4.99 once-off. Yours for good.</p>
            <Link href="/dashboard/billing" className="btn btn-light btn-sm btn-block nowrap">
              Go Premium
            </Link>
          </div>
        ) : (
          <div className="dash-promo dash-promo-active">
            <span className="dash-promo-icon">
              <Sparkles size={17} aria-hidden="true" />
            </span>
            <strong>Premium is active</strong>
            <p>Themes, scheduling and email signups are unlocked.</p>
          </div>
        )}

        <div className="dash-sidebar-spacer" />

        <div className="dash-user">
          <div className="dash-user-row">
            <span className="dash-avatar">
              {user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" />
              ) : (
                initials
              )}
            </span>
            <div className="dash-user-meta">
              <strong>{user.name}</strong>
              <span>@{user.username}</span>
            </div>
            <button
              type="button"
              className="dash-logout"
              onClick={signOut}
              disabled={signingOut}
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut size={18} aria-hidden="true" />
            </button>
          </div>
          <Link href={publicPath} target="_blank" className="btn btn-sidebar btn-sm btn-block nowrap">
            View my page <ExternalLink size={15} aria-hidden="true" />
          </Link>
        </div>
      </aside>

      <div className="dash-body">
        <header className="dash-topbar">
          <Logo href="/dashboard" />
          <div className="dash-topbar-actions">
            <Link href={publicPath} target="_blank" className="btn btn-secondary btn-sm nowrap">
              View page <ExternalLink size={14} aria-hidden="true" />
            </Link>
          </div>
        </header>

        <div className="dash-content">{children}</div>
      </div>

      <nav className="dash-bottomnav" aria-label="Dashboard mobile navigation">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = isActivePath(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`dash-bottom-link${active ? " is-active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
