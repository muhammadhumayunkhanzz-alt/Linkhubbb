import { createHash, timingSafeEqual } from "node:crypto";
import dns from "node:dns/promises";
import { AppError } from "@/lib/errors";
import {
  getPayfastConfig,
  isMockItnEnabled,
  parseItnBody,
  pfParamString,
  verifyItnSignature,
  type PayfastConfig,
  type PayfastFieldEntries,
} from "@/lib/payfast";
import {
  cancelPendingPayment,
  completePayment,
  getPayment,
} from "@/lib/payments";
import { getClientIp } from "@/lib/rate-limit";

export const maxDuration = 15;

const PAYFAST_VALID_HOSTS = [
  "www.payfast.co.za",
  "sandbox.payfast.co.za",
  "w1w.payfast.co.za",
  "w2w.payfast.co.za",
];

function textResponse(body: string, status: number): Response {
  return new Response(body, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function safeEqualText(a: string, b: string): boolean {
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}

/** Confirms the notification came from a Payfast IP when DNS is available. */
async function checkPayfastSource(request: Request): Promise<{ ok: boolean; checked: boolean }> {
  const ip = getClientIp(request);
  const allowed = new Set<string>();
  let lookupsSucceeded = 0;
  for (const host of PAYFAST_VALID_HOSTS) {
    try {
      const results = await dns.lookup(host, { all: true });
      lookupsSucceeded += 1;
      for (const result of results) allowed.add(result.address);
    } catch {
      // One hostname failing must not block checking the others.
    }
  }
  if (lookupsSucceeded === 0 || allowed.size === 0) return { ok: true, checked: false };
  return { ok: allowed.has(ip), checked: true };
}

/** Payfast's recommended server-to-server confirmation. */
async function confirmWithPayfast(config: PayfastConfig, entries: PayfastFieldEntries): Promise<boolean> {
  const body = pfParamString(entries, { skipEmpty: false, excludeSignature: true });
  try {
    const response = await fetch(config.validateUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const text = (await response.text()).trim();
    return response.ok && text === "VALID";
  } catch (error) {
    console.error("[linkhub:itn] Payfast validation request failed", error);
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    if (rawBody.length > 64_000) return textResponse("Payload too large", 413);

    const payload = parseItnBody(rawBody);
    const { entries, fields } = payload;
    const config = getPayfastConfig();

    const mockEnabled = isMockItnEnabled();
    const mockSecret = process.env.PAYFAST_ITN_MOCK_SECRET || "";
    const headerSecret = request.headers.get("x-payfast-mock-secret") || "";
    const mockRequest = mockEnabled && Boolean(mockSecret) && safeEqualText(headerSecret, mockSecret);

    if (!mockRequest) {
      if (!config.enabled) return textResponse("Payfast is not configured", 503);
      if (fields.merchant_id !== config.merchantId) return textResponse("Invalid merchant", 400);
    } else if (config.merchantId && fields.merchant_id && fields.merchant_id !== config.merchantId) {
      return textResponse("Invalid merchant", 400);
    }

    // 1. Signature check, using the exact field order and encoding Payfast signed.
    if (!verifyItnSignature(entries, config.passphrase)) {
      return textResponse("Invalid signature", 400);
    }

    const paymentId = fields.m_payment_id || "";
    const payment = paymentId ? await getPayment(paymentId) : null;
    if (!payment) return textResponse("Unknown payment", 400);

    // 2. Tie the notification to the account and amount we created.
    if (!fields.custom_str1 || fields.custom_str1 !== payment.userId) {
      return textResponse("Account mismatch", 400);
    }
    const paidCents = Math.round(Number(fields.amount_gross) * 100);
    if (!Number.isFinite(paidCents) || paidCents !== payment.amountCents) {
      return textResponse("Amount mismatch", 400);
    }

    // 3 & 4. Verify Payfast as the source and confirm the data with Payfast.
    if (!mockRequest) {
      // The server-to-server confirmation below is the authoritative check.
      // The sender-IP comparison only logs a warning: DNS results can differ
      // between networks (for example on serverless hosts), and rejecting on
      // that alone could leave a real payment unconfirmed.
      const source = await checkPayfastSource(request);
      if (source.checked && !source.ok) {
        console.warn("[linkhub:itn] Notification arrived from an unexpected address; relying on Payfast confirmation");
      }
      const confirmed = await confirmWithPayfast(config, entries);
      if (!confirmed) return textResponse("Could not confirm with Payfast", 400);
    }

    const status = (fields.payment_status || "").toUpperCase();
    if (status === "COMPLETE") {
      await completePayment({
        paymentId: payment.id,
        pfPaymentId: fields.pf_payment_id || "unknown",
        pfToken: fields.token || null,
        paidAmountCents: paidCents,
      });
    } else if (status === "CANCELLED") {
      await cancelPendingPayment(payment.id);
    }

    return textResponse("OK", 200);
  } catch (error) {
    if (error instanceof AppError) return textResponse(error.message, error.status);
    console.error("[linkhub:itn]", error);
    return textResponse("Error", 500);
  }
}
