import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { DeleteAccountForm, PageSettingsForm, PasswordForm, ProfileForm } from "@/components/settings-forms";
import { PageHead, PlanBadge } from "@/components/plan-status";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function DashboardSettingsPage() {
  const user = await requireUser();

  return (
    <>
      <PageHead
        eyebrow="Settings"
        title="Profile, page and account."
        description="Update how you appear, how your page looks and how your account is protected."
        actions={<PlanBadge plan={user.plan} />}
      />

      <section className="panel" aria-labelledby="profile-settings-title">
        <div className="panel-head">
          <div>
            <h2 id="profile-settings-title">Public profile</h2>
            <p className="panel-sub">Shown at the top of your Linkhub page.</p>
          </div>
          <Link href={`/u/${user.username}`} target="_blank" className="btn btn-secondary btn-sm nowrap">View page</Link>
        </div>
        <ProfileForm initial={{ name: user.name, username: user.username, bio: user.bio, avatarUrl: user.avatarUrl }} />
      </section>

      <section className="panel" aria-labelledby="page-settings-title">
        <div className="panel-head">
          <div>
            <h2 id="page-settings-title">Page design &amp; SEO</h2>
            <p className="panel-sub">Choose a look, control publishing and tune how your page appears in search.</p>
          </div>
        </div>
        <PageSettingsForm
          plan={user.plan}
          initial={{
            theme: user.theme,
            buttonStyle: user.buttonStyle,
            pageLayout: user.pageLayout,
            isPublished: user.isPublished,
            isIndexable: user.isIndexable,
            seoTitle: user.seoTitle,
            seoDescription: user.seoDescription,
            hideBranding: user.hideBranding,
          }}
        />
      </section>

      <div className="dash-two-col">
        <section className="panel" aria-labelledby="password-title">
          <div className="panel-head">
            <div>
              <h2 id="password-title">Password</h2>
              <p className="panel-sub">Changing your password signs out your other sessions.</p>
            </div>
          </div>
          <PasswordForm />
        </section>

        <section className="panel" aria-labelledby="data-title">
          <div className="panel-head">
            <div>
              <h2 id="data-title">Your data</h2>
              <p className="panel-sub">Download a copy of your profile, links, analytics and payment records.</p>
            </div>
          </div>
          <a href="/api/account/export" className="btn btn-secondary nowrap">
            <Download size={16} aria-hidden="true" /> Export my data (JSON)
          </a>
        </section>
      </div>

      <section className="panel" aria-labelledby="danger-title">
        <div className="panel-head">
          <div>
            <h2 id="danger-title">Danger zone</h2>
            <p className="panel-sub">Permanent actions. Please be certain.</p>
          </div>
        </div>
        <DeleteAccountForm username={user.username} />
      </section>
    </>
  );
}
