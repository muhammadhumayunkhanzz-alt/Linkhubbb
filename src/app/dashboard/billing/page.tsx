import type { Metadata } from "next";
import { Check } from "lucide-react";
import { BillingPanel } from "@/components/billing-panel";
import { PageHead, PlanBadge } from "@/components/plan-status";
import { requireUser } from "@/lib/auth";
import { getPayfastAmountZar, getPayfastConfig, isMockItnEnabled } from "@/lib/payfast";
import { listPayments } from "@/lib/payments";
import { PREMIUM_PRICE_LABEL } from "@/lib/site";

export const metadata: Metadata = { title: "Billing" };
export const dynamic = "force-dynamic";

type PageProps = { searchParams: Promise<{ payment?: string; cancelled?: string }> };

const PREMIUM_FEATURES = [
  "Email signup box — collect visitor emails on your page",
  "View and manage signups in your dashboard",
  "Export your email list as CSV whenever you like",
  "Up to 500 links on your page",
  "Paper, Ink and Noir page themes",
  "Pill and Outline button styles",
  "Grid and Spotlight layouts",
  "Link scheduling in South African time",
  "Hide the Linkhub badge",
  "Yours for good — one payment, no subscription",
];

export default async function DashboardBillingPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const user = await requireUser();
  const payments = await listPayments(user.id);
  const config = getPayfastConfig();
  const mockAvailable = isMockItnEnabled();

  return (
    <>
      <PageHead
        eyebrow="Billing"
        title="Plans & payments."
        description="One once-off payment. No subscription, no stored card details and no surprise renewals."
        actions={<PlanBadge plan={user.plan} />}
      />

      <BillingPanel
        isPremium={user.plan === "premium"}
        payfastReady={config.enabled}
        mockAvailable={mockAvailable}
        sandbox={config.sandbox}
        amountZar={getPayfastAmountZar()}
        priceLabel={PREMIUM_PRICE_LABEL}
        initialPaymentId={params.payment ?? null}
        cancelled={params.cancelled === "1"}
        payments={payments.map((payment) => ({
          id: payment.id,
          createdAt: payment.createdAt,
          amountCents: payment.amountCents,
          currency: payment.currency,
          status: payment.status,
          periodEnd: payment.periodEnd,
        }))}
      />

      <section className="panel" aria-labelledby="billing-features-title">
        <div className="panel-head">
          <div>
            <h2 id="billing-features-title">Everything in Premium</h2>
            <p className="panel-sub">One once-off payment of {PREMIUM_PRICE_LABEL} unlocks all of this for good.</p>
          </div>
        </div>
        <ul className="feature-checks">
          {PREMIUM_FEATURES.map((feature) => (
            <li key={feature}>
              <span aria-hidden="true"><Check size={14} /></span>
              {feature}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
