"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Clock, LoaderCircle, LockKeyhole, X } from "lucide-react";
import { ApiClientError, apiFetch } from "@/lib/client";
import { LINK_KINDS } from "@/lib/options";
import type { LinkItem, LinkKind } from "@/lib/types";

const SAST_OFFSET = 2 * 60 * 60 * 1000;

/** Converts a timestamp to a datetime-local value in South African time. */
function toLocalInput(timestamp: number | null): string {
  if (timestamp === null) return "";
  const shifted = new Date(timestamp + SAST_OFFSET);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}T${pad(
    shifted.getUTCHours(),
  )}:${pad(shifted.getUTCMinutes())}`;
}

/** datetime-local values are treated as South African Standard Time (UTC+2). */
function fromLocalInput(value: string): number | null {
  if (!value) return null;
  const parsed = Date.parse(`${value}:00+02:00`);
  return Number.isFinite(parsed) ? parsed : null;
}

export function LinkFormModal({
  initial,
  isPremium,
  onClose,
  onSaved,
}: {
  initial: LinkItem | null;
  isPremium: boolean;
  onClose: () => void;
  onSaved: (link: LinkItem, isNew: boolean) => void;
}) {
  const isNew = initial === null;
  const [kind, setKind] = useState<LinkKind>(initial?.kind ?? "link");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [url, setUrl] = useState(initial?.url ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [startsAt, setStartsAt] = useState(toLocalInput(initial?.startsAt ?? null));
  const [endsAt, setEndsAt] = useState(toLocalInput(initial?.endsAt ?? null));
  const [error, setError] = useState("");
  const [errorStatus, setErrorStatus] = useState(0);
  const [saving, setSaving] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  const kindMeta = LINK_KINDS.find((item) => item.id === kind) ?? LINK_KINDS[0];

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    titleRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setErrorStatus(0);

    const payload = {
      kind,
      title,
      url,
      description,
      isActive,
      // Free accounts cannot edit schedules. Existing Premium schedules are
      // preserved until they expire, then behave normally on the free plan.
      startsAt: isPremium ? fromLocalInput(startsAt) : (initial?.startsAt ?? null),
      endsAt: isPremium ? fromLocalInput(endsAt) : (initial?.endsAt ?? null),
    };

    if (isPremium && payload.startsAt !== null && payload.endsAt !== null && payload.endsAt <= payload.startsAt) {
      setError("The end time must be after the start time.");
      return;
    }

    setSaving(true);
    try {
      const response = isNew
        ? await apiFetch<{ ok: true; link: LinkItem }>("/api/links", { method: "POST", body: payload })
        : await apiFetch<{ ok: true; link: LinkItem }>(`/api/links/${initial.id}`, { method: "PATCH", body: payload });
      onSaved(response.link, isNew);
    } catch (caught) {
      if (caught instanceof ApiClientError) {
        setError(caught.message);
        setErrorStatus(caught.status);
      } else {
        setError("Could not save your link. Check your connection and try again.");
      }
      setSaving(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="link-modal-title">
        <div className="modal-head">
          <div>
            <p className="eyebrow">{isNew ? "New destination" : "Edit destination"}</p>
            <h2 id="link-modal-title">{isNew ? "Add a link" : "Edit link"}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          {error ? (
            <div className="form-alert" role="alert">
              {error}
              {errorStatus === 402 ? (
                <>
                  {" "}
                  <Link href="/dashboard/billing" onClick={onClose}>
                    See Premium
                  </Link>
                </>
              ) : null}
            </div>
          ) : null}

          <div className="field-row">
            <div className="field">
              <label htmlFor="link-kind">Link type</label>
              <select id="link-kind" value={kind} onChange={(event) => setKind(event.target.value as LinkKind)}>
                {LINK_KINDS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="link-title">Title</label>
              <input
                id="link-title"
                ref={titleRef}
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Latest ceramic drop"
                maxLength={80}
                required
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="link-url">Destination URL</label>
            <input
              id="link-url"
              type={kind === "mail" ? "email" : "url"}
              inputMode={kind === "mail" ? "email" : "url"}
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder={kindMeta.placeholder}
              maxLength={2048}
              autoCapitalize="none"
              spellCheck={false}
              required
            />
            <p className="field-hint">
              {kind === "mail"
                ? "Enter an email address — we will turn it into a mailto: link."
                : "Use a full web address. If you leave out https://, we add it for you."}
            </p>
          </div>

          <div className="field">
            <label htmlFor="link-description">
              Short description <span className="label-optional">optional</span>
            </label>
            <input
              id="link-description"
              type="text"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="A little context under the title"
              maxLength={160}
            />
          </div>

          <label className="check-row check-row-boxed">
            <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} />
            <span>
              <strong>Show this link on my page</strong>
              <small>Turn it off to pause the link without deleting it.</small>
            </span>
          </label>

          <div className={`schedule-box${isPremium ? "" : " is-locked"}`}>
            <div className="schedule-head">
              <span>
                <Clock size={16} aria-hidden="true" /> Schedule <em>Premium</em>
              </span>
              {!isPremium ? (
                <Link href="/dashboard/billing" onClick={onClose} className="schedule-upgrade">
                  <LockKeyhole size={13} aria-hidden="true" /> Unlock with Premium
                </Link>
              ) : null}
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="link-start">Show from</label>
                <input
                  id="link-start"
                  type="datetime-local"
                  value={startsAt}
                  onChange={(event) => setStartsAt(event.target.value)}
                  disabled={!isPremium}
                />
              </div>
              <div className="field">
                <label htmlFor="link-end">Hide after</label>
                <input
                  id="link-end"
                  type="datetime-local"
                  value={endsAt}
                  onChange={(event) => setEndsAt(event.target.value)}
                  disabled={!isPremium}
                />
              </div>
            </div>
            <p className="field-hint">
              Optional. Times use South African time (SAST). Leave either blank for no limit.
            </p>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary nowrap" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary nowrap" disabled={saving}>
              {saving ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : null}
              {saving ? "Saving…" : isNew ? "Add link" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export { fromLocalInput };
