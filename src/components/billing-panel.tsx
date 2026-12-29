"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, LoaderCircle, ShieldCheck, Sparkles } from "lucide-react";
import { ApiClientError, apiFetch } from "@/lib/client";
import { useToast } from "./toast";

interface PaymentRow {
  id: string;
  createdAt: number;
  amountCents: number;
  currency: string;
  status: string;
  periodEnd: number | null;
}

/**
 * The checkout API returns ordered [name, value] pairs. Older/newer servers
 * could send a plain object instead, so both shapes are accepted here.
 */
function toFieldPairs(fields: [string, string][] | Record<string, string> | null | undefined): [string, string][] {
  if (!fields) return [];
  if (Array.isArray(fields)) {
    return fields
      .filter((pair): pair is [string, string] => Array.isArray(pair) && pair.length === 2)
      .map(([name, value]) => [String(name), String(value)]);
  }
  if (typeof fields === "object") {
    return Object.entries(fields).map(([name, value]) => [name, String(value)]);
  }
  return [];
}

function formatDate(value: number): string {
  return new Date(value).toLocaleString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Johannesburg",
  });
}

export function BillingPanel({
  isPremium,
  payfastReady,
  mockAvailable,
  sandbox,
  amountZar,
  priceLabel,
  initialPaymentId,
  cancelled,
  payments: initialPayments,
}: {
  isPremium: boolean;
  payfastReady: boolean;
  mockAvailable: boolean;
  sandbox: boolean;
  amountZar: string;
  priceLabel: string;
  initialPaymentId: string | null;
  cancelled: boolean;
  payments: PaymentRow[];
}) {
  const router = useRouter();
  const { notify } = useToast();
  const [busy, setBusy] = useState<"payfast" | "mock" | null>(null);
  const [error, setError] = useState("");
  const [polling, setPolling] = useState(Boolean(initialPaymentId));

  useEffect(() => {
    if (!initialPaymentId) return;
    let attempts = 0;
    let stopped = false;
    const timer = window.setInterval(async () => {
      attempts += 1;
      try {
        const response = await apiFetch<{ payment: { status: string }; plan: string }>(
          `/api/payments/status?id=${encodeURIComponent(initialPaymentId)}`,
        );
        if (stopped) return;
        if (response.payment.status === "complete") {
          window.clearInterval(timer);
          setPolling(false);
          notify("Payment confirmed. Premium is active.");
          router.refresh();
        } else if (response.payment.status !== "pending" || attempts >= 12) {
          window.clearInterval(timer);
          setPolling(false);
          if (response.payment.status === "pending") {
            setError("We have not received Payfast's confirmation yet. Refresh this page in a minute or two.");
          }
        }
      } catch {
        if (attempts >= 12) {
          window.clearInterval(timer);
          setPolling(false);
        }
      }
    }, 3000);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [initialPaymentId, notify, router]);

  async function startPayfast() {
    if (busy) return;
    setError("");
    setBusy("payfast");
    try {
      const response = await apiFetch<{
        ok: true;
        action: string;
        fields: [string, string][] | Record<string, string>;
        paymentId: string;
      }>("/api/payfast/checkout", { method: "POST" });
      const fieldPairs = toFieldPairs(response.fields);
      if (!fieldPairs.length || !/^https:\/\/(sandbox\.|www\.)?payfast\.co\.za\//i.test(response.action || "")) {
        throw new Error("Unexpected Payfast checkout response.");
      }
      const form = document.createElement("form");
      form.method = "POST";
      form.action = response.action;
      form.acceptCharset = "UTF-8";
      for (const [name, value] of fieldPairs) {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = name;
        input.value = value;
        form.appendChild(input);
      }
      document.body.appendChild(form);
      form.submit();
    } catch (caught) {
      if (caught instanceof ApiClientError) {
        setError(caught.message);
      } else {
        console.error("[linkhub:billing] Could not open Payfast checkout", caught);
        setError("Could not start checkout. Please try again.");
      }
      setBusy(null);
    }
  }

  async function simulatePayment() {
    if (busy) return;
    setError("");
    setBusy("mock");
    try {
      await apiFetch("/api/payfast/mock-complete", { method: "POST" });
      notify("Simulated payment complete. Premium unlocked for local testing.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof ApiClientError ? caught.message : "The local simulator is not available.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      {initialPaymentId && polling ? (
        <div className="welcome-banner" role="status">
          <span className="welcome-icon"><LoaderCircle size={18} className="spin" aria-hidden="true" /></span>
          <div>
            <strong>Waiting for Payfast to confirm your payment…</strong>
            <p>This page updates automatically as soon as the payment clears.</p>
          </div>
        </div>
      ) : null}
      {cancelled ? (
        <div className="form-alert" role="status">Checkout was cancelled. You have not been charged.</div>
      ) : null}

      <div className="dash-two-col">
        <section className="panel plan-card" aria-labelledby="plan-title">
          <p className="eyebrow">{isPremium ? "Also included" : "Your plan"}</p>
          <h2 id="plan-title">Free</h2>
          <p className="plan-price">
            $0 <small>forever</small>
          </p>
          <ul className="plan-list">
            <li><CheckCircle2 size={16} aria-hidden="true" /> 6 links on your page, forever</li>
            <li><CheckCircle2 size={16} aria-hidden="true" /> Analytics for 7, 30 or 90 days</li>
            <li><CheckCircle2 size={16} aria-hidden="true" /> Traffic sources, top links and CSV export</li>
            <li><CheckCircle2 size={16} aria-hidden="true" /> QR code, share tools and SEO controls</li>
            <li><CheckCircle2 size={16} aria-hidden="true" /> Mono theme, rounded buttons, classic layout</li>
          </ul>
        </section>

        <section className="panel plan-card plan-card-premium" aria-labelledby="premium-plan-title">
          <p className="eyebrow"><Sparkles size={14} aria-hidden="true" /> {isPremium ? "Unlocked" : "Once-off upgrade"}</p>
          <h2 id="premium-plan-title">Premium</h2>
          <p className="plan-price">
            {priceLabel} <small>once-off · yours for good</small>
          </p>
          {isPremium ? (
            <p className="plan-status-line">
              <CheckCircle2 size={17} aria-hidden="true" /> Premium is unlocked on your account. Thank you for supporting Linkhub.
            </p>
          ) : (
            <p className="plan-status-line">One payment. No subscription, no expiry. Unlocks as soon as Payfast confirms.</p>
          )}

          {error ? <div className="form-alert" role="alert">{error}</div> : null}

          <div className="plan-actions">
            <button type="button" className="btn btn-primary btn-block nowrap" onClick={startPayfast} disabled={busy !== null || !payfastReady || isPremium}>
              {busy === "payfast" ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : isPremium ? <CheckCircle2 size={17} aria-hidden="true" /> : <CreditCard size={17} aria-hidden="true" />}
              {isPremium ? "Premium unlocked" : `Get Premium for ${priceLabel}`}
            </button>
            {!payfastReady && !isPremium ? (
              <p className="field-hint">
                Payfast is not connected in this environment yet. Add the Payfast merchant details to enable live checkout.
              </p>
            ) : null}
            {mockAvailable && !isPremium ? (
              <button type="button" className="btn btn-secondary btn-block nowrap" onClick={simulatePayment} disabled={busy !== null}>
                {busy === "mock" ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : null}
                Simulated payment (local testing only)
              </button>
            ) : null}
          </div>

          <p className="field-hint plan-disclosure">
            <ShieldCheck size={15} aria-hidden="true" /> Payfast processes the payment and settles in South African rand
            (ZAR). The charge is a single once-off payment of {priceLabel} (currently R{amountZar}). Premium never
            expires and never renews automatically.
            {sandbox ? " Sandbox mode is on, so no real money moves." : ""}{" "}
            By paying you agree to our <Link href="/terms">Terms</Link> and{" "}
            <Link href="/refund-policy">Refund Policy</Link>.
          </p>
        </section>
      </div>

      <section className="panel" aria-labelledby="history-title">
        <div className="panel-head">
          <div>
            <h2 id="history-title">Payment history</h2>
            <p className="panel-sub">Your last 50 payment records.</p>
          </div>
        </div>
        {initialPayments.length ? (
          <div className="table-scroll">
            <table className="pay-table">
              <thead>
                <tr><th scope="col">Date</th><th scope="col">Amount</th><th scope="col">Status</th><th scope="col">Premium</th></tr>
              </thead>
              <tbody>
                {initialPayments.map((payment) => (
                  <tr key={payment.id}>
                    <td>{formatDate(payment.createdAt)}</td>
                    <td>R{(payment.amountCents / 100).toFixed(2)}</td>
                    <td><span className={`status-pill status-${payment.status === "complete" ? "live" : payment.status === "pending" ? "scheduled" : "paused"}`}>{payment.status}</span></td>
                    <td>{payment.status === "complete" ? "Unlocked for good" : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="panel-empty">
            <span className="panel-empty-icon"><CreditCard size={22} aria-hidden="true" /></span>
            <strong>No payments yet</strong>
            <p>Your Payfast payment records will appear here.</p>
          </div>
        )}
      </section>
    </>
  );
}
