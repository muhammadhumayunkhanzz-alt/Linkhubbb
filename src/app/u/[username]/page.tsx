import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { ProfileView } from "@/components/profile-view";
import { ViewTracker } from "@/components/view-tracker";
import { listVisibleLinks } from "@/lib/links";
import { absoluteUrl, profilePath, profileUrl, SITE_NAME } from "@/lib/site";
import type { User } from "@/lib/types";
import { getUserByUsername } from "@/lib/users";
import { usernameIssue } from "@/lib/validation";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ username: string }> };

async function loadProfile(username: string): Promise<User | null> {
  const clean = username.toLowerCase();
  if (usernameIssue(clean)) return null;
  const user = await getUserByUsername(clean);
  if (!user || !user.isPublished) return null;
  return user;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params;
  const user = await loadProfile(username).catch(() => null);
  if (!user) {
    return {
      title: "Page not found",
      description: "This Linkhub page does not exist or is not public.",
      robots: { index: false, follow: false },
    };
  }

  const canonical = profilePath(user.username);
  const defaultTitle = `${user.name} (@${user.username}) — All links in one place`;
  const title = user.seoTitle || defaultTitle;
  const description = (
    user.seoDescription ||
    user.bio ||
    `Every link from ${user.name} in one place: socials, work, shop and more.`
  ).slice(0, 160);
  const ogImage = `/api/og/${user.username}`;

  return {
    title: { absolute: `${title} · ${SITE_NAME}` },
    description,
    keywords: [user.name, user.username, `${user.name} links`, `${user.username} link in bio`],
    alternates: { canonical },
    robots: user.isIndexable
      ? {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
        }
      : { index: false, follow: false },
    openGraph: {
      type: "profile",
      url: canonical,
      siteName: SITE_NAME,
      locale: "en_ZA",
      title: `${title} · ${SITE_NAME}`,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: `${user.name} on Linkhub` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · ${SITE_NAME}`,
      description,
      images: [ogImage],
    },
  };
}

export default async function PublicProfilePage({ params }: PageProps) {
  const { username } = await params;
  const user = await loadProfile(username);
  if (!user) notFound();

  const links = await listVisibleLinks(user.id);
  const pageUrl = profileUrl(user.username);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      url: pageUrl,
      name: `${user.name} (@${user.username})`,
      description: user.bio || `All links from ${user.name} in one place.`,
      dateModified: new Date(user.updatedAt).toISOString(),
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: absoluteUrl("/") },
      mainEntity: {
        "@type": "Person",
        name: user.name,
        alternateName: `@${user.username}`,
        description: user.bio || undefined,
        url: pageUrl,
        image: user.avatarUrl || `${absoluteUrl("")}/api/og/${user.username}`,
        sameAs: links.filter((link) => /^https?:\/\//i.test(link.url)).map((link) => link.url),
      },
      hasPart: {
        "@type": "ItemList",
        itemListElement: links.map((link, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: link.title,
          url: link.url,
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Linkhub", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: user.name, item: pageUrl },
      ],
    },
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      <main id="main">
        <ProfileView user={user} links={links} />
        {user.isIndexable ? <ViewTracker username={user.username} /> : null}
      </main>
    </>
  );
}
