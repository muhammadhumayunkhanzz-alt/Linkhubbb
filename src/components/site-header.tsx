"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Logo } from "./logo";

const NAV_LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader({ authed = false }: { authed?: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <Logo />

        <nav className="site-nav" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <Link key={item.href} href={item.href} className="site-nav-link">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="site-header-actions">
          {authed ? (
            <Link href="/dashboard" className="btn btn-primary btn-sm">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm hide-mobile">
                Log in
              </Link>
              <Link href="/signup" className="btn btn-primary btn-sm hide-mobile">
                Claim your page
              </Link>
            </>
          )}
          <button
            type="button"
            className="icon-btn menu-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-menu" className="mobile-menu">
          <div className="container mobile-menu-inner">
            <nav className="mobile-menu-links" aria-label="Mobile navigation">
              {NAV_LINKS.map((item) => (
                <Link key={item.href} href={item.href} className="mobile-menu-link" onClick={() => setOpen(false)}>
                  {item.label}
                </Link>
              ))}
              <Link href="/privacy" className="mobile-menu-link" onClick={() => setOpen(false)}>
                Privacy
              </Link>
              <Link href="/terms" className="mobile-menu-link" onClick={() => setOpen(false)}>
                Terms
              </Link>
            </nav>
            <div className="mobile-menu-actions">
              {authed ? (
                <Link href="/dashboard" className="btn btn-primary btn-block" onClick={() => setOpen(false)}>
                  Open dashboard
                </Link>
              ) : (
                <>
                  <Link href="/login" className="btn btn-secondary" onClick={() => setOpen(false)}>
                    Log in
                  </Link>
                  <Link href="/signup" className="btn btn-primary" onClick={() => setOpen(false)}>
                    Claim your page
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
