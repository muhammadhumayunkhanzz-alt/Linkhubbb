import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site";
import { Logo } from "./logo";

const PRODUCT_LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/signup", label: "Create your page" },
];

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/refund-policy", label: "Refund Policy" },
  { href: "/privacy#cookies", label: "Cookie notice" },
  { href: "/terms#premium", label: "Premium & payments" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo />
            <p>
              One beautiful page for every link you share. Built for creators, small businesses and anyone with
              something worth clicking.
            </p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="footer-email">
              {CONTACT_EMAIL}
            </a>
          </div>

          <div className="footer-col">
            <h2>Product</h2>
            <ul>
              {PRODUCT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h2>Legal</h2>
            <ul>
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h2>Your account</h2>
            <ul>
              <li>
                <Link href="/login">Log in</Link>
              </li>
              <li>
                <Link href="/signup">Sign up free</Link>
              </li>
              <li>
                <Link href="/dashboard">Dashboard</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {year} Linkhub. All rights reserved.</p>
          <p>Free to start · Premium for $4.99 · Payments secured by Payfast</p>
        </div>
      </div>
    </footer>
  );
}
