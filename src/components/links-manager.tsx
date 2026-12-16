"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  Clock,
  GripVertical,
  Link2,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { ApiClientError, apiFetch } from "@/lib/client";
import type { LinkItem, Plan } from "@/lib/types";
import { prettyUrl } from "@/lib/url";
import { KindIcon } from "./kind-icon";
import { LinkFormModal } from "./link-form-modal";
import { useToast } from "./toast";

function formatSast(timestamp: number): string {
  return new Date(timestamp).toLocaleString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Johannesburg",
  });
}

function linkStatus(link: LinkItem, now: number): { label: string; tone: "live" | "paused" | "scheduled" | "expired" } {
  if (!link.isActive) return { label: "Paused", tone: "paused" };
  if (link.startsAt !== null && link.startsAt > now) return { label: "Scheduled", tone: "scheduled" };
  if (link.endsAt !== null && link.endsAt <= now) return { label: "Expired", tone: "expired" };
  return { label: "Live", tone: "live" };
}

export function LinksManager({
  initialLinks,
  plan,
  limit,
}: {
  initialLinks: LinkItem[];
  plan: Plan;
  limit: number;
}) {
  const [links, setLinks] = useState<LinkItem[]>(initialLinks);
  const [modal, setModal] = useState<{ link: LinkItem | null; key: number } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [ordering, setOrdering] = useState(false);
  const dragId = useRef<string | null>(null);
  const { notify } = useToast();
  const isPremium = plan === "premium";
  const atLimit = links.length >= limit;
  const now = Date.now();

  function openNew() {
    if (atLimit) return;
    setModal({ link: null, key: Date.now() });
  }

  function handleSaved(saved: LinkItem, isNew: boolean) {
    setLinks((current) => (isNew ? [...current, saved] : current.map((link) => (link.id === saved.id ? saved : link))));
    setModal(null);
    notify(isNew ? "Link added to your page." : "Link updated.");
  }

  async function toggleActive(link: LinkItem) {
    if (busyId) return;
    setBusyId(link.id);
    try {
      const response = await apiFetch<{ ok: true; link: LinkItem }>(`/api/links/${link.id}`, {
        method: "PATCH",
        body: { isActive: !link.isActive },
      });
      setLinks((current) => current.map((item) => (item.id === link.id ? response.link : item)));
      notify(response.link.isActive ? "Link is showing on your page." : "Link paused. It is hidden from visitors.");
    } catch (error) {
      notify(error instanceof ApiClientError ? error.message : "Could not update that link.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function removeLink(link: LinkItem) {
    if (busyId) return;
    const confirmed = window.confirm(`Delete “${link.title}”? This also removes its click history and cannot be undone.`);
    if (!confirmed) return;
    setBusyId(link.id);
    try {
      await apiFetch(`/api/links/${link.id}`, { method: "DELETE" });
      setLinks((current) => current.filter((item) => item.id !== link.id));
      notify("Link deleted.");
    } catch (error) {
      notify(error instanceof ApiClientError ? error.message : "Could not delete that link.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function persistOrder(next: LinkItem[], previous: LinkItem[]) {
    setLinks(next);
    setOrdering(true);
    try {
      await apiFetch("/api/links/reorder", { method: "POST", body: { ids: next.map((link) => link.id) } });
    } catch (error) {
      setLinks(previous);
      notify(error instanceof ApiClientError ? error.message : "Could not reorder your links.", "error");
    } finally {
      setOrdering(false);
    }
  }

  function moveLink(index: number, direction: -1 | 1) {
    if (ordering) return;
    const target = index + direction;
    if (target < 0 || target >= links.length) return;
    const previous = links;
    const next = [...links];
    [next[index], next[target]] = [next[target], next[index]];
    void persistOrder(next, previous);
  }

  function handleDrop(targetId: string) {
    const sourceId = dragId.current;
    dragId.current = null;
    if (!sourceId || sourceId === targetId || ordering) return;
    const sourceIndex = links.findIndex((link) => link.id === sourceId);
    const targetIndex = links.findIndex((link) => link.id === targetId);
    if (sourceIndex < 0 || targetIndex < 0) return;
    const previous = links;
    const next = [...links];
    const [moved] = next.splice(sourceIndex, 1);
    next.splice(targetIndex, 0, moved);
    void persistOrder(next, previous);
  }

  return (
    <>
      <div className="links-toolbar">
        <p className="links-count">
          <strong>{links.length}</strong> of {limit} links used
          {!isPremium ? <span> · Free plan</span> : <span> · Premium</span>}
        </p>
        {atLimit ? (
          isPremium ? (
            <span className="btn btn-secondary btn-sm is-disabled nowrap" aria-disabled="true">
              Limit reached
            </span>
          ) : (
            <Link href="/dashboard/billing" className="btn btn-primary btn-sm nowrap">
              <Sparkles size={16} aria-hidden="true" /> Unlock up to 500 links
            </Link>
          )
        ) : (
          <button type="button" className="btn btn-primary btn-sm nowrap" onClick={openNew}>
            <Plus size={17} aria-hidden="true" /> Add link
          </button>
        )}
      </div>

      {!isPremium && atLimit ? (
        <div className="limit-callout" role="status">
          <span className="limit-callout-icon">
            <Sparkles size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>You have filled all {limit} free link spots.</strong>
            <p>Upgrade to Premium for up to 500 links, scheduling and more — $4.99 once off, yours for good.</p>
          </div>
          <Link href="/dashboard/billing" className="btn btn-primary btn-sm nowrap">
            Go Premium
          </Link>
        </div>
      ) : null}

      {links.length === 0 ? (
        <div className="panel panel-empty links-empty">
          <span className="panel-empty-icon">
            <Link2 size={24} aria-hidden="true" />
          </span>
          <h2>Your page is ready for its first link.</h2>
          <p>Add a social profile, a shop, a video, a booking page or anything else worth a tap.</p>
          <button type="button" className="btn btn-primary nowrap" onClick={openNew}>
            <Plus size={17} aria-hidden="true" /> Add your first link
          </button>
        </div>
      ) : (
        <ul className="links-list" aria-label="Your links">
          {links.map((link, index) => {
            const status = linkStatus(link, now);
            const busy = busyId === link.id;
            return (
              <li
                key={link.id}
                className={`link-row${status.tone === "live" ? "" : " is-muted"}`}
                draggable
                onDragStart={(event) => {
                  dragId.current = link.id;
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", link.id);
                }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  handleDrop(link.id);
                }}
              >
                <span className="link-grip" title="Drag to reorder" aria-hidden="true">
                  <GripVertical size={19} />
                </span>
                <span className="link-kind-icon" aria-hidden="true">
                  <KindIcon kind={link.kind} size={20} />
                </span>
                <div className="link-main">
                  <div className="link-title-line">
                    <strong>{link.title}</strong>
                    <span className={`status-pill status-${status.tone}`}>{status.label}</span>
                  </div>
                  <span className="link-url">
                    {link.url.startsWith("mailto:") ? link.url : prettyUrl(link.url)}
                  </span>
                  {link.description ? <span className="link-desc">{link.description}</span> : null}
                  {link.startsAt !== null || link.endsAt !== null ? (
                    <span className="link-schedule">
                      <Clock size={13} aria-hidden="true" />
                      {link.startsAt !== null ? `From ${formatSast(link.startsAt)}` : "Visible immediately"}
                      {link.endsAt !== null ? ` · until ${formatSast(link.endsAt)}` : ""} (SAST)
                    </span>
                  ) : null}
                </div>
                <div className="link-actions">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={link.isActive}
                    aria-label={link.isActive ? `Pause ${link.title}` : `Show ${link.title}`}
                    className={`switch${link.isActive ? " is-on" : ""}`}
                    onClick={() => toggleActive(link)}
                    disabled={busy}
                  >
                    <span />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Edit ${link.title}`}
                    title="Edit"
                    onClick={() => setModal({ link, key: Date.now() })}
                    disabled={busy}
                  >
                    <Pencil size={17} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Move ${link.title} up`}
                    title="Move up"
                    onClick={() => moveLink(index, -1)}
                    disabled={index === 0 || ordering || busy}
                  >
                    <ChevronUp size={18} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Move ${link.title} down`}
                    title="Move down"
                    onClick={() => moveLink(index, 1)}
                    disabled={index === links.length - 1 || ordering || busy}
                  >
                    <ChevronDown size={18} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-danger"
                    aria-label={`Delete ${link.title}`}
                    title="Delete"
                    onClick={() => removeLink(link)}
                    disabled={busy}
                  >
                    <Trash2 size={17} aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="links-footnote">
        Tip: drag a row by its handle on desktop, or use the up and down arrows on any device. Changes appear on
        your public page immediately.
      </p>

      {modal ? (
        <LinkFormModal
          key={modal.key}
          initial={modal.link}
          isPremium={isPremium}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      ) : null}
    </>
  );
}
