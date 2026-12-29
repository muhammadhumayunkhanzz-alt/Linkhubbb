import type { ButtonStyle, LinkKind, PageLayout, ThemeName } from "./types";

export const LINK_KINDS: { id: LinkKind; label: string; placeholder: string }[] = [
  { id: "link", label: "Link", placeholder: "https://example.com" },
  { id: "website", label: "Website", placeholder: "https://yourwebsite.com" },
  { id: "instagram", label: "Instagram", placeholder: "https://instagram.com/yourname" },
  { id: "youtube", label: "YouTube", placeholder: "https://youtube.com/@yourchannel" },
  { id: "x", label: "X / Twitter", placeholder: "https://x.com/yourname" },
  { id: "tiktok", label: "TikTok", placeholder: "https://tiktok.com/@yourname" },
  { id: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/yourname" },
  { id: "github", label: "GitHub", placeholder: "https://github.com/yourname" },
  { id: "music", label: "Music", placeholder: "https://open.spotify.com/artist/..." },
  { id: "video", label: "Video", placeholder: "https://youtu.be/..." },
  { id: "podcast", label: "Podcast", placeholder: "https://open.spotify.com/show/..." },
  { id: "portfolio", label: "Portfolio", placeholder: "https://yourportfolio.com" },
  { id: "store", label: "Shop", placeholder: "https://yourstore.com" },
  { id: "booking", label: "Booking", placeholder: "https://calendly.com/yourname" },
  { id: "mail", label: "Email", placeholder: "mailto:hello@example.com" },
  { id: "whatsapp", label: "WhatsApp", placeholder: "https://wa.me/27820000000" },
  { id: "document", label: "Document", placeholder: "https://docs.google.com/..." },
];

export const LINK_KIND_LABELS: Record<LinkKind, string> = Object.fromEntries(
  LINK_KINDS.map((kind) => [kind.id, kind.label]),
) as Record<LinkKind, string>;

export const LINK_KIND_IDS = LINK_KINDS.map((kind) => kind.id) as [LinkKind, ...LinkKind[]];

export const THEMES: {
  id: ThemeName;
  label: string;
  description: string;
  premium: boolean;
  swatches: [string, string, string];
}[] = [
  {
    id: "cobalt",
    label: "Mono",
    description: "Crisp black on white. Clean, quiet, timeless.",
    premium: false,
    swatches: ["#0a0a0a", "#ffffff", "#e5e5e5"],
  },
  {
    id: "paper",
    label: "Paper",
    description: "Soft off-white with charcoal ink.",
    premium: true,
    swatches: ["#f5f5f4", "#171717", "#a3a3a3"],
  },
  {
    id: "frost",
    label: "Ink",
    description: "White type on deep black.",
    premium: true,
    swatches: ["#0a0a0a", "#fafafa", "#737373"],
  },
  {
    id: "midnight",
    label: "Noir",
    description: "Pure black with sharp contrast.",
    premium: true,
    swatches: ["#000000", "#ffffff", "#525252"],
  },
];

export const THEME_IDS = THEMES.map((theme) => theme.id) as [ThemeName, ...ThemeName[]];

export const BUTTON_STYLES: {
  id: ButtonStyle;
  label: string;
  description: string;
  premium: boolean;
}[] = [
  { id: "rounded", label: "Rounded", description: "Soft, considered corners.", premium: false },
  { id: "pill", label: "Pill", description: "Fully rounded capsule buttons.", premium: true },
  { id: "outline", label: "Outline", description: "Light outlined buttons.", premium: true },
];

export const BUTTON_STYLE_IDS = BUTTON_STYLES.map((style) => style.id) as [
  ButtonStyle,
  ...ButtonStyle[],
];

export const LAYOUTS: {
  id: PageLayout;
  label: string;
  description: string;
  premium: boolean;
}[] = [
  { id: "classic", label: "Classic", description: "One clean vertical stack.", premium: false },
  { id: "grid", label: "Grid", description: "Two columns on larger screens.", premium: true },
  { id: "spotlight", label: "Spotlight", description: "Big centred header, then your links.", premium: true },
];

export const LAYOUT_IDS = LAYOUTS.map((layout) => layout.id) as [PageLayout, ...PageLayout[]];

export const FREE_THEME_IDS: ThemeName[] = THEMES.filter((theme) => !theme.premium).map((t) => t.id);
export const FREE_BUTTON_STYLES: ButtonStyle[] = BUTTON_STYLES.filter((s) => !s.premium).map((s) => s.id);
export const FREE_LAYOUTS: PageLayout[] = LAYOUTS.filter((l) => !l.premium).map((l) => l.id);

export const EMAIL_HEADLINE_MAX = 70;
export const DEFAULT_EMAIL_HEADLINE = "Get occasional updates by email";

export const FAQS = [
  {
    question: "Is Linkhub free to use?",
    answer:
      "Yes — free forever, no card required. Every account gets a live Linkhub page, up to six links, sharing and a QR code, plus full analytics: 7, 30 or 90 days of views and clicks, traffic sources, top links and CSV export.",
  },
  {
    question: "What does Premium include?",
    answer:
      "A single $4.99 payment unlocks an email signup box on your page so you can collect visitor emails and export them as CSV, up to 500 links, the Paper, Ink and Noir page themes, pill and outline buttons, grid and spotlight layouts, link scheduling and the option to hide the Linkhub badge. It stays unlocked on your account — there is nothing to renew.",
  },
  {
    question: "Does Premium renew or expire?",
    answer:
      "No. Premium is a once-off payment, not a subscription. It never renews automatically and it never expires. Your page stays live on the free plan if you never upgrade.",
  },
  {
    question: "How do payments work?",
    answer:
      "Payments are processed securely by Payfast. Linkhub never sees or stores your card details. Payfast settles in South African rand (ZAR) and the checkout shows the exact ZAR amount for the $4.99 price. Premium unlocks as soon as Payfast confirms the payment.",
  },
  {
    question: "Can I get a refund?",
    answer:
      "Yes, in the cases set out in our Refund Policy. If you were charged twice or by mistake, or paid and Premium never unlocked, we will refund you in full. If you changed your mind and have not used any Premium features, ask within 7 days of paying and we will refund you. Approved refunds go back through Payfast to the original payment method. Email us to start a request.",
  },
  {
    question: "Will my Linkhub page show up on Google?",
    answer:
      "Yes. Public pages are built to be indexed and include their own title, description, social preview image and structured data. You can switch search indexing off at any time in Settings.",
  },
  {
    question: "Can I delete my account and data?",
    answer:
      "Yes. Export your data or delete your account from Settings. Deleting your account removes your profile, links, analytics events, sessions and payment records from the active database.",
  },
];
