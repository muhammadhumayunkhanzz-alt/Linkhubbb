import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/logo";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main id="main" className="status-page">
      <div className="status-card">
        <Logo />
        <p className="status-code">404</p>
        <h1>This link went nowhere.</h1>
        <p>
          The page you are looking for does not exist, was renamed, or is not public right now. The rest of Linkhub
          is still very much here.
        </p>
        <div className="status-actions">
          <Link href="/" className="btn btn-primary btn-lg nowrap">
            Back to home <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/pricing" className="btn btn-secondary btn-lg nowrap">
            See pricing
          </Link>
        </div>
      </div>
    </main>
  );
}
