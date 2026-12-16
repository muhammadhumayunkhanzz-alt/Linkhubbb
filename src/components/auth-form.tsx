"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { ApiClientError, apiFetch } from "@/lib/client";
import { cleanUsername, usernameIssue } from "@/lib/validation";

type Mode = "login" | "signup";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const isSignup = mode === "signup";

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const usernameHint = useMemo(() => {
    if (!isSignup || !username) return "";
    return usernameIssue(username) || "Looks good.";
  }, [isSignup, username]);

  function handleNameChange(value: string) {
    setName(value);
    if (isSignup && !usernameTouched) setUsername(cleanUsername(value.replace(/\s+/g, "-")));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (isSignup) {
      const issue = usernameIssue(username);
      if (issue) {
        setError(issue);
        return;
      }
      if (password.length < 10 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        setError("Use at least 10 characters with at least one letter and one number.");
        return;
      }
      if (!acceptTerms) {
        setError("Please accept the Terms of Service and Privacy Policy.");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isSignup) {
        await apiFetch("/api/auth/signup", {
          method: "POST",
          body: { name, username, email, password, acceptTerms },
        });
        router.push("/dashboard?welcome=1");
      } else {
        await apiFetch("/api/auth/login", { method: "POST", body: { email, password } });
        router.push("/dashboard");
      }
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiClientError) {
        setError(caught.message);
      } else {
        setError("Could not reach Linkhub. Check your connection and try again.");
      }
      setSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      {error ? (
        <div className="form-alert" role="alert">
          {error}
        </div>
      ) : null}

      {isSignup ? (
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Maya Chen"
            value={name}
            onChange={(event) => handleNameChange(event.target.value)}
            maxLength={60}
            required
          />
        </div>
      ) : null}

      {isSignup ? (
        <div className="field">
          <label htmlFor="username">Your Linkhub username</label>
          <div className="input-prefix">
            <span aria-hidden="true">linkhubbb.vercel.app/u/</span>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="mayachen"
              value={username}
              onChange={(event) => {
                setUsernameTouched(true);
                setUsername(cleanUsername(event.target.value));
              }}
              maxLength={30}
              aria-describedby="username-help"
              required
            />
          </div>
          <p
            id="username-help"
            className={`field-hint${username && usernameHint !== "Looks good." ? " is-error" : ""}`}
          >
            {username ? usernameHint : "3–30 lowercase letters, numbers or hyphens. This becomes your public page."}
          </p>
        </div>
      ) : null}

      <div className="field">
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          maxLength={254}
          required
        />
      </div>

      <div className="field">
        <label htmlFor="password">Password</label>
        <div className="password-wrap">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete={isSignup ? "new-password" : "current-password"}
            placeholder={isSignup ? "At least 10 characters" : "Your password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            maxLength={128}
            aria-describedby={isSignup ? "password-help" : undefined}
            required
          />
          <button
            type="button"
            className="password-toggle"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((value) => !value)}
          >
            {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </div>
        {isSignup ? (
          <p id="password-help" className="field-hint">
            10+ characters, including at least one letter and one number.
          </p>
        ) : null}
      </div>

      {isSignup ? (
        <label className="check-row">
          <input
            type="checkbox"
            checked={acceptTerms}
            onChange={(event) => setAcceptTerms(event.target.checked)}
            required
          />
          <span>
            I agree to the <Link href="/terms">Terms of Service</Link> and{" "}
            <Link href="/privacy">Privacy Policy</Link>.
          </span>
        </label>
      ) : null}

      <button type="submit" className="btn btn-primary btn-lg btn-block nowrap" disabled={submitting}>
        {submitting ? (
          <LoaderCircle size={18} className="spin" aria-hidden="true" />
        ) : (
          <ArrowRight size={18} aria-hidden="true" />
        )}
        {submitting ? (isSignup ? "Creating your page…" : "Signing in…") : isSignup ? "Create my Linkhub" : "Sign in"}
      </button>

      <p className="auth-switch">
        {isSignup ? (
          <>
            Already have an account? <Link href="/login">Sign in</Link>
          </>
        ) : (
          <>
            New to Linkhub? <Link href="/signup">Create your page free</Link>
          </>
        )}
      </p>
    </form>
  );
}
