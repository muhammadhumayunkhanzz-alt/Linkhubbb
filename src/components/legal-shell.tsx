import type { ReactNode } from "react";
import { LEGAL_EFFECTIVE_DATE } from "@/lib/site";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function LegalShell({
  authed,
  kicker,
  title,
  intro,
  sections,
  effectiveDate,
  children,
}: {
  authed: boolean;
  kicker: string;
  title: string;
  intro: string;
  sections: { id: string; title: string }[];
  effectiveDate?: string;
  children: ReactNode;
}) {
  return (
    <>
      <SiteHeader authed={authed} />
      <main id="main" className="legal-page">
        <div className="container">
          <header className="legal-hero">
            <p className="eyebrow">{kicker}</p>
            <h1>{title}</h1>
            <p className="legal-intro">{intro}</p>
            <p className="legal-effective">Effective date: {effectiveDate ?? LEGAL_EFFECTIVE_DATE}</p>
          </header>

          <div className="legal-layout">
            <aside className="legal-toc" aria-label="On this page">
              <p>On this page</p>
              <ol>
                {sections.map((section, index) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </aside>
            <article className="legal-content">{children}</article>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
