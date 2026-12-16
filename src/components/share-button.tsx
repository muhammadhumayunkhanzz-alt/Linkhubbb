"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { useToast } from "./toast";
import { copyText } from "./copy-button";

export function ShareButton({
  url,
  title,
  label = "Share",
  className = "btn btn-secondary btn-sm nowrap",
}: {
  url: string;
  title: string;
  label?: string;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  const { notify } = useToast();

  async function handleShare() {
    if (busy) return;
    setBusy(true);
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      const ok = await copyText(url);
      notify(ok ? "Link copied — ready to share." : "Could not copy the link. Copy it manually instead.", ok ? "success" : "error");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      const ok = await copyText(url);
      if (ok) notify("Link copied — ready to share.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" className={className} onClick={handleShare} disabled={busy}>
      <Share2 size={16} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
