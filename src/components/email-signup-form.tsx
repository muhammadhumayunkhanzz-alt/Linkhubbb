"use client";

import { useState, type FormEvent } from "react";
import { Check, LoaderCircle } from "lucide-react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Email signup box shown on Premium public pages. The same component is used
 * (with `preview`) in the dashboard so owners see exactly what visitors get.
 */
export function EmailSignupForm({
  username,
  headline,
  preview = false,
}: {
  username: string;
  headline: string;
  preview?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (preview || state === "sending") return;
    setError("");

    const value = email.trim();
    if (!EMAIL_PATTERN.test(value)) {
      setError("Enter a valid email address.");
      return;
    }

    setState("sending");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email: value, company }),
        credentials: "same-origin",
      });
      const payload = (await response.json().catch(() => null)) as { error?: unknown } | null;
      if (!response.ok) {
        setError(typeof payload?.error === "string" ? payload.error : "Could not add you to the list. Please try again.");
        setState("idle");
        return;
      }
      setState("done");
    } catch {
      setError("Check your connection and try again.");
      setState("idle");
    }
  }

  return (
    <section className="profile-signup" aria-label="Email signup">
      <h2 className="profile-signup-title">{headline || "Get occasional updates by email"}</h2>

      {state === "done" ? (
        <p className="profile-signup-done" role="status">
          <Check size={16} aria-hidden="true" /> You&apos;re on the list. Thanks for signing up.
        </p>
      ) : (
        <form className="profile-signup-form" onSubmit={handleSubmit} noValidate>
          <label className="sr-only" htmlFor={`signup-email-${username}`}>
            Email address
          </label>
          <input
            id={`signup-email-${username}`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            maxLength={254}
            disabled={preview}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          {/* Honeypot for bots — hidden from people and assistive tech. */}
          <input
            className="profile-signup-trap"
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
          />
          <button type="submit" className="nowrap" disabled={preview || state === "sending"}>
            {state === "sending" ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : null}
            Subscribe
          </button>
        </form>
      )}

      {error ? (
        <p className="profile-signup-error" role="alert">
          {error}
        </p>
      ) : null}

      {preview ? <p className="profile-signup-hint">Design preview — visitors sign up on your live page.</p> : null}
    </section>
  );
}
