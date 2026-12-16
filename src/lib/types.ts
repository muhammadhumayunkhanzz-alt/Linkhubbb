export type Plan = "free" | "premium";
export type ThemeName = "cobalt" | "paper" | "frost" | "midnight";
export type ButtonStyle = "rounded" | "pill" | "outline";
export type PageLayout = "classic" | "grid" | "spotlight";
export type LinkKind =
  | "link"
  | "instagram"
  | "youtube"
  | "x"
  | "tiktok"
  | "linkedin"
  | "github"
  | "music"
  | "mail"
  | "store"
  | "booking"
  | "portfolio"
  | "video"
  | "podcast"
  | "whatsapp"
  | "website"
  | "document";

export interface User {
  id: string;
  email: string;
  name: string;
  username: string;
  bio: string;
  avatarUrl: string;
  plan: Plan;
  premiumUntil: number | null;
  theme: ThemeName;
  buttonStyle: ButtonStyle;
  pageLayout: PageLayout;
  seoTitle: string;
  seoDescription: string;
  hideBranding: boolean;
  collectEmails: boolean;
  emailHeadline: string;
  isPublished: boolean;
  isIndexable: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface LinkItem {
  id: string;
  userId: string;
  kind: LinkKind;
  title: string;
  url: string;
  description: string;
  position: number;
  isActive: boolean;
  startsAt: number | null;
  endsAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface LinkInput {
  kind: LinkKind;
  title: string;
  url: string;
  description: string;
  isActive: boolean;
  startsAt: number | null;
  endsAt: number | null;
}

export interface PublicProfileCard {
  username: string;
  name: string;
  bio: string;
  avatarUrl: string;
  linkCount: number;
  updatedAt: number;
}

export interface Payment {
  id: string;
  userId: string;
  amountCents: number;
  currency: string;
  status: "pending" | "complete" | "cancelled" | "failed";
  pfPaymentId: string | null;
  periodStart: number | null;
  periodEnd: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface DailyPoint {
  date: string;
  views: number;
  clicks: number;
}

export interface TopLink {
  id: string;
  title: string;
  kind: LinkKind;
  clicks: number;
}

export interface SourceCount {
  source: string;
  clicks: number;
}

export interface AnalyticsSummary {
  days: number;
  views: number;
  clicks: number;
  ctr: number;
  daily: DailyPoint[];
  topLinks: TopLink[];
  sources: SourceCount[];
}

export interface Lead {
  id: string;
  email: string;
  createdAt: number;
}

export interface LeadSummary {
  total: number;
  last7Days: number;
  last30Days: number;
  latestAt: number | null;
}
