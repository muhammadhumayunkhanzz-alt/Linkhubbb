export const SITE_NAME = "Linkhub";
export const SITE_TAGLINE = "One link. Your whole world.";
export const SITE_DESCRIPTION =
  "Linkhub gives you one clean, fast page for every link you share — free forever, with click insights, a QR code and an optional $4.99 once-off Premium unlock.";
export const PREMIUM_PRICE_LABEL = "$4.99";
export const FREE_LINK_LIMIT = 6;
export const PREMIUM_LINK_LIMIT = 500;

export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@linkhubbb.vercel.app";

export const LEGAL_EFFECTIVE_DATE = "16 December 2026";

export function getBaseUrl(): string {
  const explicit = (process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || "").trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (production) return `https://${production}`;

  const deployment = process.env.VERCEL_URL;
  if (deployment) return `https://${deployment}`;

  return "http://localhost:3000";
}

export function absoluteUrl(path = ""): string {
  const base = getBaseUrl();
  if (!path) return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function profilePath(username: string): string {
  return `/u/${username}`;
}

export function profileUrl(username: string): string {
  return absoluteUrl(profilePath(username));
}
