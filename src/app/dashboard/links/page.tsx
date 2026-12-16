import type { Metadata } from "next";
import { LinksManager } from "@/components/links-manager";
import { PageHead, PlanBadge } from "@/components/plan-status";
import { requireUser } from "@/lib/auth";
import { listLinks } from "@/lib/links";
import { FREE_LINK_LIMIT, PREMIUM_LINK_LIMIT } from "@/lib/site";

export const metadata: Metadata = { title: "Links" };
export const dynamic = "force-dynamic";

export default async function DashboardLinksPage() {
  const user = await requireUser();
  const links = await listLinks(user.id);
  const limit = user.plan === "premium" ? PREMIUM_LINK_LIMIT : FREE_LINK_LIMIT;

  return (
    <>
      <PageHead
        eyebrow="Links"
        title="Everything you share, in order."
        description="Add destinations, pause them, schedule them on Premium and put the ones that matter most at the top."
        actions={<PlanBadge plan={user.plan} />}
      />
      <LinksManager initialLinks={links} plan={user.plan} limit={limit} />
    </>
  );
}
