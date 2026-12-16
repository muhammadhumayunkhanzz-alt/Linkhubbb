/**
 * Accepts normal web addresses with or without a protocol and returns a
 * normalised http(s) URL. Anything else (javascript:, data:, credentials in
 * the URL, malformed hosts) is rejected.
 */
export function normalizeHttpUrl(input: string): string | null {
  let value = input.trim();
  if (!value) return null;

  if (value.startsWith("//")) value = `https:${value}`;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(value)) value = `https://${value}`;

  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (url.username || url.password) return null;
    if (!url.hostname || (!url.hostname.includes(".") && url.hostname !== "localhost")) return null;
    if (value.length > 2048) return null;
    return url.toString();
  } catch {
    return null;
  }
}

const MAILTO_PATTERN = /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i;

/** Link destinations may be http(s) URLs or, for email buttons, a mailto address. */
export function normalizeLinkUrl(input: string): string | null {
  const value = input.trim();
  if (/^mailto:/i.test(value)) return MAILTO_PATTERN.test(value) ? value : null;
  return normalizeHttpUrl(value);
}

export function isMailtoUrl(value: string): boolean {
  return /^mailto:/i.test(value.trim());
}

export function normalizeAvatarUrl(input: string): string | null | "invalid" {
  const value = input.trim();
  if (!value) return null;
  return normalizeHttpUrl(value) ?? "invalid";
}

export function prettyUrl(input: string): string {
  try {
    const url = new URL(input);
    return `${url.hostname.replace(/^www\./, "")}${url.pathname === "/" ? "" : url.pathname}`;
  } catch {
    return input;
  }
}

/** Normalises a traffic source into a short domain or campaign label. */
export function normalizeReferralSource(input: string | null | undefined): string | null {
  const value = (input || "").trim();
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) {
    try {
      const host = new URL(value).hostname.toLowerCase().replace(/^www\./, "");
      return host ? host.slice(0, 100) : null;
    } catch {
      return null;
    }
  }
  const cleaned = value.toLowerCase().replace(/^www\./, "");
  return /^[a-z0-9][a-z0-9.-]{0,99}$/.test(cleaned) ? cleaned : null;
}

export function referrerHost(referrer: string | null): string | null {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
    return host.slice(0, 100) || null;
  } catch {
    return null;
  }
}
