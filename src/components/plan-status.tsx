import type { ReactNode } from "react";

export function PageHead({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="page-head">
      <div className="page-head-copy">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description ? <p className="page-head-desc">{description}</p> : null}
      </div>
      {actions ? <div className="page-head-actions">{actions}</div> : null}
    </header>
  );
}

export function PlanBadge({ plan }: { plan: "free" | "premium" }) {
  return (
    <span className={`plan-badge${plan === "premium" ? " is-premium" : ""}`}>
      {plan === "premium" ? "Premium" : "Free plan"}
    </span>
  );
}
