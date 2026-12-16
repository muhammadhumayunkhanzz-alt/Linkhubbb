import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./dashboard.css";
import "./profile.css";
import { SITE_DESCRIPTION, SITE_NAME, getBaseUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(getBaseUrl()),
  title: {
    default: "Linkhub — One link. Your whole world.",
    template: "%s · Linkhub",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "link in bio",
    "bio link",
    "Linkhub",
    "linktree alternative",
    "creator page",
    "social media links",
    "link management",
    "click analytics",
    "QR code link page",
  ],
  authors: [{ name: "Linkhub", url: "/" }],
  creator: "Linkhub",
  publisher: "Linkhub",
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_ZA",
    url: "/",
    siteName: "Linkhub",
    title: "Linkhub — One link. Your whole world.",
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Linkhub — One link. Your whole world.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Linkhub — One link. Your whole world.",
    description: SITE_DESCRIPTION,
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: ["/icon.svg"],
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  formatDetection: { email: false, address: false, telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0a",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZA" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
