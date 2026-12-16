import type { ReactNode } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  Globe,
  Link2,
  Mail,
  Mic,
  MessageCircle,
  Music2,
  ShoppingBag,
  Video,
} from "lucide-react";
import type { LinkKind } from "@/lib/types";

function SvgFrame({ children, size = 20 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function KindIcon({ kind, size = 20 }: { kind: LinkKind; size?: number }) {
  switch (kind) {
    case "instagram":
      return (
        <SvgFrame size={size}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
        </SvgFrame>
      );
    case "youtube":
      return (
        <SvgFrame size={size}>
          <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
          <path d="M10.2 9.4v5.2l4.4-2.6z" fill="currentColor" stroke="none" />
        </SvgFrame>
      );
    case "x":
      return (
        <SvgFrame size={size}>
          <path d="M5 4l14 16M19 4L5 20" />
        </SvgFrame>
      );
    case "tiktok":
      return (
        <SvgFrame size={size}>
          <path d="M14 4v10.5a4 4 0 1 1-4-4" />
          <path d="M14 4c.9 2.2 2.6 3.4 5 3.6" />
        </SvgFrame>
      );
    case "linkedin":
      return (
        <SvgFrame size={size}>
          <rect x="3" y="3" width="18" height="18" rx="4" />
          <path d="M8 10.5V17M8 7.5v.01M12 17v-3.6a2.4 2.4 0 0 1 4.8 0V17" />
        </SvgFrame>
      );
    case "github":
      return (
        <SvgFrame size={size}>
          <path d="M9 19c-4 1.2-4-2-5.5-2.5M15 21v-3.2c0-1 .1-1.5-.5-2.1 2.7-.3 5.5-1.3 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.3 1.3a11.4 11.4 0 0 0-6 0C6.3 2.9 5.3 3.2 5.3 3.2a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 3.9 9.7c0 4.6 2.8 5.6 5.5 6-.6.6-.6 1.2-.5 2.1V21" />
        </SvgFrame>
      );
    case "music":
      return <Music2 size={size} aria-hidden="true" />;
    case "mail":
      return <Mail size={size} aria-hidden="true" />;
    case "store":
      return <ShoppingBag size={size} aria-hidden="true" />;
    case "booking":
      return <CalendarDays size={size} aria-hidden="true" />;
    case "portfolio":
      return <BriefcaseBusiness size={size} aria-hidden="true" />;
    case "video":
      return <Video size={size} aria-hidden="true" />;
    case "podcast":
      return <Mic size={size} aria-hidden="true" />;
    case "whatsapp":
      return <MessageCircle size={size} aria-hidden="true" />;
    case "website":
      return <Globe size={size} aria-hidden="true" />;
    case "document":
      return <FileText size={size} aria-hidden="true" />;
    default:
      return <Link2 size={size} aria-hidden="true" />;
  }
}
