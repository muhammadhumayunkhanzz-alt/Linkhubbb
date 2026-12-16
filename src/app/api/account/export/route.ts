import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { getAnalytics } from "@/lib/analytics";
import { jsonError } from "@/lib/http";
import { listLeads } from "@/lib/leads";
import { listLinks } from "@/lib/links";
import { listPayments } from "@/lib/payments";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");

    const [links, payments, analytics, leads] = await Promise.all([
      listLinks(user.id),
      listPayments(user.id),
      getAnalytics(user.id, 90),
      listLeads(user.id, 5000),
    ]);

    const payload = {
      exportedAt: new Date().toISOString(),
      account: {
        name: user.name,
        username: user.username,
        email: user.email,
        bio: user.bio,
        avatarUrl: user.avatarUrl,
        plan: user.plan,
        premiumUntil: user.premiumUntil ? new Date(user.premiumUntil).toISOString() : null,
        createdAt: new Date(user.createdAt).toISOString(),
      },
      page: {
        theme: user.theme,
        buttonStyle: user.buttonStyle,
        layout: user.pageLayout,
        isPublished: user.isPublished,
        isIndexable: user.isIndexable,
        seoTitle: user.seoTitle,
        seoDescription: user.seoDescription,
        collectEmails: user.collectEmails,
        emailHeadline: user.emailHeadline,
      },
      emailSignups: leads.map((lead) => ({
        email: lead.email,
        signedUpAt: new Date(lead.createdAt).toISOString(),
      })),
      links: links.map((link) => ({
        kind: link.kind,
        title: link.title,
        url: link.url,
        description: link.description,
        isActive: link.isActive,
        startsAt: link.startsAt ? new Date(link.startsAt).toISOString() : null,
        endsAt: link.endsAt ? new Date(link.endsAt).toISOString() : null,
      })),
      analytics,
      payments: payments.map((payment) => ({
        date: new Date(payment.createdAt).toISOString(),
        amount: (payment.amountCents / 100).toFixed(2),
        currency: payment.currency,
        status: payment.status,
        periodEnd: payment.periodEnd ? new Date(payment.periodEnd).toISOString() : null,
      })),
    };

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="linkhub-${user.username}-data.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
