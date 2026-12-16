"use client";

import { useEffect } from "react";

/**
 * Records one view per browser session. Uses document.referrer at page load
 * (the real traffic source) because a later fetch would only see this page.
 */
export function ViewTracker({ username }: { username: string }) {
  useEffect(() => {
    const key = `lh_view_${username}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // Storage can be blocked; the server-side rate limit still applies.
    }

    const params = new URLSearchParams(window.location.search);
    let source = params.get("ref") || params.get("utm_source") || "";
    if (!source && document.referrer) {
      try {
        const referrer = new URL(document.referrer);
        if (referrer.origin !== window.location.origin) source = document.referrer;
      } catch {
        source = "";
      }
    }

    fetch("/api/track/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      keepalive: true,
      body: JSON.stringify({ username, source: source.slice(0, 300) }),
    }).catch(() => undefined);
  }, [username]);

  return null;
}
