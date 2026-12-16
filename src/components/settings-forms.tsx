"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, LockKeyhole, Sparkles } from "lucide-react";
import { ApiClientError, apiFetch } from "@/lib/client";
import { BUTTON_STYLES, LAYOUTS, THEMES } from "@/lib/options";
import type { ButtonStyle, PageLayout, Plan, ThemeName } from "@/lib/types";
import { useToast } from "./toast";

export function ProfileForm({ initial }: { initial: { name: string; username: string; bio: string; avatarUrl: string } }) {
  const router = useRouter();
  const { notify } = useToast();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await apiFetch("/api/account/profile", { method: "PATCH", body: form });
      notify("Profile updated.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof ApiClientError ? caught.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="settings-form" onSubmit={submit} noValidate>
      {error ? <div className="form-alert" role="alert">{error}</div> : null}
      <div className="field-row">
        <div className="field">
          <label htmlFor="set-name">Display name</label>
          <input id="set-name" value={form.name} maxLength={60} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="field">
          <label htmlFor="set-username">Username</label>
          <input id="set-username" value={form.username} maxLength={30} onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })} required />
          <p className="field-hint">Your page lives at /u/{form.username || "yourname"}. Saving a new username changes your link.</p>
        </div>
      </div>
      <div className="field">
        <label htmlFor="set-bio">Bio <span className="label-optional">{form.bio.length}/160</span></label>
        <textarea id="set-bio" value={form.bio} maxLength={160} rows={3} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
      </div>
      <div className="field">
        <label htmlFor="set-avatar">Avatar image URL <span className="label-optional">optional</span></label>
        <input id="set-avatar" value={form.avatarUrl} maxLength={2048} placeholder="https://…" onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })} />
      </div>
      <button type="submit" className="btn btn-primary nowrap" disabled={saving}>
        {saving ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : null} Save profile
      </button>
    </form>
  );
}

export function PageSettingsForm({
  plan,
  initial,
}: {
  plan: Plan;
  initial: {
    theme: ThemeName;
    buttonStyle: ButtonStyle;
    pageLayout: PageLayout;
    isPublished: boolean;
    isIndexable: boolean;
    seoTitle: string;
    seoDescription: string;
    hideBranding: boolean;
  };
}) {
  const router = useRouter();
  const { notify } = useToast();
  const isPremium = plan === "premium";
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await apiFetch("/api/account/page", { method: "PATCH", body: form });
      notify("Page settings saved.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof ApiClientError ? caught.message : "Could not save page settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="settings-form" onSubmit={submit} noValidate>
      {error ? <div className="form-alert" role="alert">{error}</div> : null}

      <fieldset className="choice-fieldset">
        <legend>Theme {isPremium ? null : <em>Premium</em>}</legend>
        <div className="choice-grid">
          {THEMES.map((theme) => {
            const locked = theme.premium && !isPremium;
            return (
              <label key={theme.id} className={`choice-card${form.theme === theme.id ? " is-selected" : ""}${locked ? " is-locked" : ""}`}>
                <input type="radio" name="theme" value={theme.id} checked={form.theme === theme.id} disabled={locked} onChange={() => setForm({ ...form, theme: theme.id })} />
                <span className="choice-swatches" aria-hidden="true">{theme.swatches.map((c) => <i key={c} style={{ background: c }} />)}</span>
                <strong>{theme.label} {locked ? <LockKeyhole size={13} aria-hidden="true" /> : null}</strong>
                <small>{theme.description}</small>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="choice-fieldset">
        <legend>Button style {isPremium ? null : <em>Premium</em>}</legend>
        <div className="choice-grid">
          {BUTTON_STYLES.map((style) => {
            const locked = style.premium && !isPremium;
            return (
              <label key={style.id} className={`choice-card${form.buttonStyle === style.id ? " is-selected" : ""}${locked ? " is-locked" : ""}`}>
                <input type="radio" name="buttonStyle" value={style.id} checked={form.buttonStyle === style.id} disabled={locked} onChange={() => setForm({ ...form, buttonStyle: style.id })} />
                <strong>{style.label} {locked ? <LockKeyhole size={13} aria-hidden="true" /> : null}</strong>
                <small>{style.description}</small>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="choice-fieldset">
        <legend>Layout {isPremium ? null : <em>Premium</em>}</legend>
        <div className="choice-grid">
          {LAYOUTS.map((layout) => {
            const locked = layout.premium && !isPremium;
            return (
              <label key={layout.id} className={`choice-card${form.pageLayout === layout.id ? " is-selected" : ""}${locked ? " is-locked" : ""}`}>
                <input type="radio" name="pageLayout" value={layout.id} checked={form.pageLayout === layout.id} disabled={locked} onChange={() => setForm({ ...form, pageLayout: layout.id })} />
                <strong>{layout.label} {locked ? <LockKeyhole size={13} aria-hidden="true" /> : null}</strong>
                <small>{layout.description}</small>
              </label>
            );
          })}
        </div>
      </fieldset>

      {isPremium ? (
        <label className="check-row check-row-boxed">
          <input type="checkbox" checked={form.hideBranding} onChange={(e) => setForm({ ...form, hideBranding: e.target.checked })} />
          <span><strong>Hide the Linkhub badge</strong><small>Remove the small branding footer from your public page.</small></span>
        </label>
      ) : (
        <p className="field-hint"><Sparkles size={14} aria-hidden="true" /> Premium themes, button styles, layouts and hiding the badge are included with <Link href="/dashboard/billing">Premium</Link>.</p>
      )}

      <label className="check-row check-row-boxed">
        <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
        <span><strong>Publish my page</strong><small>Turn off to show an “unavailable” notice to visitors.</small></span>
      </label>
      <label className="check-row check-row-boxed">
        <input type="checkbox" checked={form.isIndexable} onChange={(e) => setForm({ ...form, isIndexable: e.target.checked })} />
        <span><strong>Allow search engines to index my page</strong><small>Turn off to add noindex to your public page and keep it out of sitemaps.</small></span>
      </label>

      <div className="field-row">
        <div className="field">
          <label htmlFor="set-seo-title">SEO title <span className="label-optional">{form.seoTitle.length}/70</span></label>
          <input id="set-seo-title" value={form.seoTitle} maxLength={70} placeholder="Your name — links and work" onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="set-seo-desc">SEO description <span className="label-optional">{form.seoDescription.length}/160</span></label>
          <input id="set-seo-desc" value={form.seoDescription} maxLength={160} placeholder="One sentence about what visitors will find." onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} />
        </div>
      </div>

      <button type="submit" className="btn btn-primary nowrap" disabled={saving}>
        {saving ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : null} Save page settings
      </button>
    </form>
  );
}

export function PasswordForm() {
  const { notify } = useToast();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await apiFetch("/api/account/password", { method: "POST", body: { currentPassword, newPassword } });
      setCurrentPassword("");
      setNewPassword("");
      notify("Password updated. Other sessions have been signed out.");
    } catch (caught) {
      setError(caught instanceof ApiClientError ? caught.message : "Could not change your password.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="settings-form" onSubmit={submit} noValidate>
      {error ? <div className="form-alert" role="alert">{error}</div> : null}
      <div className="field-row">
        <div className="field">
          <label htmlFor="set-current-pw">Current password</label>
          <input id="set-current-pw" type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="set-new-pw">New password</label>
          <input id="set-new-pw" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={10} required />
          <p className="field-hint">At least 10 characters with a letter and a number.</p>
        </div>
      </div>
      <button type="submit" className="btn btn-secondary nowrap" disabled={saving}>
        {saving ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : null} Update password
      </button>
    </form>
  );
}

export function DeleteAccountForm({ username }: { username: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmName, setConfirmName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (confirmName.trim().toLowerCase() !== username.toLowerCase()) {
      setError(`Type ${username} to confirm you want to delete your account.`);
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/api/account", { method: "DELETE", body: { password } });
      router.push("/");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof ApiClientError ? caught.message : "Could not delete your account.");
      setSaving(false);
    }
  }

  return (
    <form className="settings-form danger-zone" onSubmit={submit} noValidate>
      <p>Deleting your account removes your page, links, analytics and payment history. This cannot be undone.</p>
      {error ? <div className="form-alert" role="alert">{error}</div> : null}
      <div className="field-row">
        <div className="field">
          <label htmlFor="del-confirm">Type <strong>{username}</strong> to confirm</label>
          <input id="del-confirm" value={confirmName} onChange={(e) => setConfirmName(e.target.value)} autoComplete="off" required />
        </div>
        <div className="field">
          <label htmlFor="del-pw">Your password</label>
          <input id="del-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </div>
      </div>
      <button type="submit" className="btn btn-danger nowrap" disabled={saving}>
        {saving ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : null} Delete my account
      </button>
    </form>
  );
}
