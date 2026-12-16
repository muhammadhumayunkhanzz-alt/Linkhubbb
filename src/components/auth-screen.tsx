import Link from "next/link";
import { ArrowLeft, BarChart3, Check, Globe2, MailPlus, Palette } from "lucide-react";
import { AuthForm } from "./auth-form";
import { Logo } from "./logo";

const PERKS = [
  { icon: Globe2, text: "A fast, findable page at linkhubbb.vercel.app/u/yourname" },
  { icon: BarChart3, text: "Real views and click insights from day one" },
  { icon: Palette, text: "Polished themes and layouts when you go Premium" },
  { icon: MailPlus, text: "Premium email signup box to grow your list" },
];

export function AuthScreen({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";

  return (
    <div className="auth-screen">
      <aside className="auth-aside">
        <div className="auth-aside-top">
          <Logo light />
          <Link href="/" className="auth-back-link">
            <ArrowLeft size={16} aria-hidden="true" /> Back to home
          </Link>
        </div>

        <div className="auth-aside-copy">
          <p className="eyebrow eyebrow-light">{isSignup ? "Your page starts here" : "Welcome back"}</p>
          <h2>{isSignup ? "One link. Your whole world." : "Pick up where you left off."}</h2>
          <p>
            {isSignup
              ? "Create an account, add your links and share one URL everywhere. Free forever, with an optional $4.99 once-off Premium upgrade."
              : "Sign in to update your links, check your clicks and manage your page."}
          </p>
        </div>

        <ul className="auth-perks">
          {PERKS.map((perk) => {
            const Icon = perk.icon;
            return (
              <li key={perk.text}>
                <span className="auth-perk-icon">
                  <Icon size={17} aria-hidden="true" />
                </span>
                {perk.text}
              </li>
            );
          })}
        </ul>

        <div className="auth-mini-profile" aria-hidden="true">
          <div className="amp-cover" />
          <div className="amp-body">
            <span className="amp-avatar">Y</span>
            <strong>yourname</strong>
            <small>Everything you share, one tap away.</small>
            <div className="amp-links">
              <span>
                <Check size={13} /> Latest work
              </span>
              <span>
                <Check size={13} /> Shop
              </span>
              <span>
                <Check size={13} /> Say hello
              </span>
            </div>
          </div>
        </div>
      </aside>

      <div className="auth-main">
        <div className="auth-mobile-top">
          <Logo />
          <Link href="/" className="auth-back-link auth-back-dark">
            <ArrowLeft size={16} aria-hidden="true" /> Home
          </Link>
        </div>

        <div className="auth-card">
          <p className="eyebrow">{isSignup ? "Create your free account" : "Sign in"}</p>
          <h1>{isSignup ? "Claim your Linkhub." : "Welcome back."}</h1>
          <p className="auth-sub">
            {isSignup
              ? "Choose your username now — you can change it later in Settings."
              : "Enter the email and password you signed up with."}
          </p>
          <AuthForm mode={mode} />
        </div>

        <p className="auth-footnote">
          Protected by rate limits and encrypted password hashing. By continuing you agree to our{" "}
          <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}
