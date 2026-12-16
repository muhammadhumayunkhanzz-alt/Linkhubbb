"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="status-page">
      <div className="status-card">
        <p className="status-code">Oops</p>
        <h1>Something tripped over a cable.</h1>
        <p>
          The page could not load properly. Try again — if it keeps happening, come back in a few minutes or head
          back to the homepage.
        </p>
        <div className="status-actions">
          <button type="button" className="btn btn-primary btn-lg nowrap" onClick={() => reset()}>
            <RefreshCw size={17} aria-hidden="true" /> Try again
          </button>
          <Link href="/" className="btn btn-secondary btn-lg nowrap">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
