"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useToast } from "./toast";

async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to the legacy path.
  }
  try {
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(area);
    return copied;
  } catch {
    return false;
  }
}

export function CopyButton({
  value,
  label = "Copy",
  className = "btn btn-secondary btn-sm",
  compact = false,
}: {
  value: string;
  label?: string;
  className?: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const { notify } = useToast();

  async function handleCopy() {
    const ok = await copyText(value);
    if (ok) {
      setCopied(true);
      notify("Link copied to your clipboard.");
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      notify("Could not copy automatically. Select the link and copy it manually.", "error");
    }
  }

  return (
    <button type="button" className={`${className} nowrap`} onClick={handleCopy} aria-label={label}>
      {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      {compact ? null : <span>{copied ? "Copied" : label}</span>}
    </button>
  );
}

export { copyText };
