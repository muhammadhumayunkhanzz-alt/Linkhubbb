import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { LinkItem, User } from "@/lib/types";
import { EmailSignupForm } from "./email-signup-form";
import { KindIcon } from "./kind-icon";

export function ProfileView({
  user,
  links,
  preview = false,
}: {
  user: Pick<
    User,
    | "name"
    | "username"
    | "bio"
    | "avatarUrl"
    | "theme"
    | "buttonStyle"
    | "pageLayout"
    | "hideBranding"
    | "plan"
    | "collectEmails"
    | "emailHeadline"
  >;
  links: LinkItem[];
  preview?: boolean;
}) {
  const initial = user.name.trim().slice(0, 1).toUpperCase() || "L";
  const showBranding = !(user.plan === "premium" && user.hideBranding);
  const showSignup = preview || (user.plan === "premium" && user.collectEmails);

  return (
    <div
      className={`profile-shell${preview ? " is-preview" : ""}`}
      data-theme={preview || user.plan === "premium" ? user.theme : "cobalt"}
      data-layout={preview || user.plan === "premium" ? user.pageLayout : "classic"}
      data-button-style={preview || user.plan === "premium" ? user.buttonStyle : "rounded"}
    >
      <div className="profile-bg" aria-hidden="true">
        <span className="profile-orb profile-orb-a" />
        <span className="profile-orb profile-orb-b" />
        <span className="profile-ring" />
      </div>

      <div className="profile-wrap">
        <article className="profile-card" aria-label={`${user.name}'s Linkhub page`}>
          <header className="profile-head">
            <div className="profile-avatar">
              {user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" />
              ) : (
                <span aria-hidden="true">{initial}</span>
              )}
            </div>
            <div className="profile-identity">
              <h1 className="profile-name">{user.name}</h1>
              <p className="profile-handle">@{user.username}</p>
              {user.bio ? <p className="profile-bio">{user.bio}</p> : null}
            </div>
          </header>

          <nav className="profile-links" aria-label="Links">
            {links.map((link, index) => {
              const inner = (
                <>
                  <span className="profile-link-icon" aria-hidden="true">
                    <KindIcon kind={link.kind} size={20} />
                  </span>
                  <span className="profile-link-copy">
                    <span className="profile-link-title">{link.title}</span>
                    {link.description ? <span className="profile-link-desc">{link.description}</span> : null}
                  </span>
                  <span className="profile-link-arrow" aria-hidden="true">
                    <ArrowUpRight size={18} />
                  </span>
                </>
              );

              return preview ? (
                <div
                  key={link.id}
                  className="profile-link"
                  data-kind={link.kind}
                  style={{ ["--link-index" as string]: Math.min(index, 8) }}
                >
                  {inner}
                </div>
              ) : (
                <a
                  key={link.id}
                  className="profile-link"
                  data-kind={link.kind}
                  href={`/api/go/${link.id}`}
                  target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer nofollow"
                  title={link.description || link.title}
                  style={{ ["--link-index" as string]: Math.min(index, 8) }}
                >
                  {inner}
                </a>
              );
            })}

            {links.length === 0 ? (
              <p className="profile-empty">Nothing here yet. Check back soon for new links.</p>
            ) : null}
          </nav>

          {showSignup ? (
            <EmailSignupForm
              username={user.username}
              headline={user.plan === "premium" ? user.emailHeadline : ""}
              preview={preview}
            />
          ) : null}
        </article>

        {showBranding ? (
          preview ? (
            <div className="profile-footer">Made with Linkhub</div>
          ) : (
            <Link href="/" className="profile-footer" rel="noopener">
              Made with <strong>Linkhub</strong> — create yours
            </Link>
          )
        ) : null}
      </div>
    </div>
  );
}
