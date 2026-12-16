import type { Metadata } from "next";
import { AudiencePanel } from "@/components/audience-panel";
import { PageHead, PlanBadge } from "@/components/plan-status";
import { requireUser } from "@/lib/auth";
import { getLeadSummary, listLeads } from "@/lib/leads";
import { DEFAULT_EMAIL_HEADLINE } from "@/lib/options";

export const metadata: Metadata = { title: "Audience" };
export const dynamic = "force-dynamic";

const EMPTY_SUMMARY = { total: 0, last7Days: 0, last30Days: 0, latestAt: null as number | null };

export default async function DashboardAudiencePage() {
  const user = await requireUser();
  const isPremium = user.plan === "premium";
  const [leads, summary] = isPremium
    ? await Promise.all([listLeads(user.id, 500), getLeadSummary(user.id)])
    : [[], EMPTY_SUMMARY];

  return (
    <>
      <PageHead
        eyebrow="Audience"
        title={isPremium ? "Grow your list from your page." : "Collect emails from your page."}
        description={
          isPremium
            ? "Turn visitors into an audience. Switch on the signup box, watch emails arrive and export the list whenever you like."
            : "A signup box on your page turns one-time visitors into an email list you can keep. Included with Premium."
        }
        actions={<PlanBadge plan={user.plan} />}
      />
      <AudiencePanel
        isPremium={isPremium}
        username={user.username}
        theme={user.theme}
        initialSettings={{
          collectEmails: user.collectEmails,
          emailHeadline: user.emailHeadline || DEFAULT_EMAIL_HEADLINE,
        }}
        initialLeads={leads.map((lead) => ({ id: lead.id, email: lead.email, createdAt: lead.createdAt }))}
        initialSummary={summary}
      />
    </>
  );
}
