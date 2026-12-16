import { createHash, timingSafeEqual } from "node:crypto";
import { getBaseUrl, profileUrl } from "./site";

export const PAYFAST_HOSTS = {
  sandbox: "sandbox.payfast.co.za",
  live: "www.payfast.co.za",
} as const;

export type PayfastFieldEntries = [string, string][];

export interface PayfastConfig {
  merchantId: string;
  merchantKey: string;
  passphrase: string;
  sandbox: boolean;
  host: string;
  processUrl: string;
  validateUrl: string;
  baseUrl: string;
  enabled: boolean;
  amountZar: string;
  amountCents: number;
}

export interface PayfastItnPayload {
  entries: PayfastFieldEntries;
  fields: Record<string, string>;
}

/**
 * Equivalent to PHP's urlencode(), which Payfast uses in its reference
 * signature examples. encodeURIComponent differs for !'()*~.
 */
export function pfEncode(value: string): string {
  return encodeURIComponent(String(value).trim())
    .replace(/[!'()*~]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/%20/g, "+");
}

function entriesOf(fields: PayfastFieldEntries | Record<string, string>): PayfastFieldEntries {
  return Array.isArray(fields) ? fields : Object.entries(fields);
}

/** Builds the exact parameter string Payfast signs. */
export function pfParamString(
  fields: PayfastFieldEntries | Record<string, string>,
  options: { passphrase?: string; skipEmpty?: boolean; excludeSignature?: boolean } = {},
): string {
  const { passphrase, skipEmpty = true, excludeSignature = true } = options;
  const parts: string[] = [];
  for (const [key, rawValue] of entriesOf(fields)) {
    if (excludeSignature && key === "signature") continue;
    const value = String(rawValue ?? "");
    if (skipEmpty && value === "") continue;
    parts.push(`${key}=${pfEncode(value)}`);
  }
  if (passphrase) parts.push(`passphrase=${pfEncode(passphrase)}`);
  return parts.join("&");
}

export function md5(value: string): string {
  return createHash("md5").update(value).digest("hex");
}

export function generateSignature(
  fields: PayfastFieldEntries | Record<string, string>,
  passphrase?: string,
): string {
  return md5(pfParamString(fields, { passphrase, skipEmpty: true, excludeSignature: true }));
}

function safeEqualHex(a: string, b: string): boolean {
  if (!/^[a-f0-9]{32}$/i.test(a) || !/^[a-f0-9]{32}$/i.test(b)) return false;
  const left = Buffer.from(a.toLowerCase(), "hex");
  const right = Buffer.from(b.toLowerCase(), "hex");
  return left.length === right.length && timingSafeEqual(left, right);
}

export function verifyItnSignature(entries: PayfastFieldEntries, passphrase: string): boolean {
  const record = Object.fromEntries(entries);
  const provided = record.signature || "";
  const expected = md5(
    pfParamString(entries, { passphrase, skipEmpty: false, excludeSignature: true }),
  );
  return safeEqualHex(provided, expected);
}

/** Parses the form body without losing the field order Payfast signed. */
export function parseItnBody(body: string): PayfastItnPayload {
  if (body.length > 64_000) throw new Error("ITN body too large.");
  const params = new URLSearchParams(body);
  const entries: PayfastFieldEntries = [];
  const seen = new Set<string>();
  for (const [key, value] of params.entries()) {
    if (!key || key.length > 100 || value.length > 2000) throw new Error("Invalid ITN field.");
    if (seen.has(key)) throw new Error("Duplicate ITN field.");
    seen.add(key);
    entries.push([key, value]);
  }
  if (!entries.length) throw new Error("Empty ITN body.");
  return { entries, fields: Object.fromEntries(entries) };
}

export function getPayfastAmountZar(): string {
  const raw = (process.env.PAYFAST_AMOUNT_ZAR || "4.99").trim();
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(raw)) return "4.99";
  const amount = Number(raw);
  if (!Number.isFinite(amount) || amount < 1) return "4.99";
  return amount.toFixed(2);
}

export function amountToCents(amount: string): number {
  return Math.round(Number(amount) * 100);
}

export function getPayfastConfig(baseUrl = getBaseUrl()): PayfastConfig {
  const merchantId = (process.env.PAYFAST_MERCHANT_ID || "").trim();
  const merchantKey = (process.env.PAYFAST_MERCHANT_KEY || "").trim();
  const passphrase = (process.env.PAYFAST_PASSPHRASE || "").trim();
  const sandbox = (process.env.PAYFAST_SANDBOX || "true").toLowerCase() !== "false";
  const host = sandbox ? PAYFAST_HOSTS.sandbox : PAYFAST_HOSTS.live;
  const amountZar = getPayfastAmountZar();

  return {
    merchantId,
    merchantKey,
    passphrase,
    sandbox,
    host,
    processUrl: `https://${host}/eng/process`,
    validateUrl: `https://${host}/eng/query/validate`,
    baseUrl: baseUrl.replace(/\/+$/, ""),
    enabled: Boolean(merchantId && merchantKey && passphrase && /^https?:\/\//.test(baseUrl)),
    amountZar,
    amountCents: amountToCents(amountZar),
  };
}

/** The "simulate payment" tools exist only in local development. */
export function isMockItnEnabled(): boolean {
  return process.env.NODE_ENV !== "production" && process.env.PAYFAST_MOCK_ITNS === "true";
}

export function buildCheckoutFields(input: {
  config: PayfastConfig;
  paymentId: string;
  user: { id: string; name: string; email: string };
}): Record<string, string> {
  const { config, paymentId, user } = input;
  const nameParts = user.name.trim().split(/\s+/);
  const firstName = nameParts[0] || "Linkhub user";
  const lastName = nameParts.slice(1).join(" ");

  const fields: Record<string, string> = {
    merchant_id: config.merchantId,
    merchant_key: config.merchantKey,
    return_url: `${config.baseUrl}/dashboard/billing?payment=${encodeURIComponent(paymentId)}`,
    cancel_url: `${config.baseUrl}/dashboard/billing?payment=${encodeURIComponent(paymentId)}&cancelled=1`,
    notify_url: `${config.baseUrl}/api/payfast/itn`,
    name_first: firstName,
    ...(lastName ? { name_last: lastName } : {}),
    email_address: user.email,
    m_payment_id: paymentId,
    amount: config.amountZar,
    item_name: "Linkhub Premium - lifetime unlock",
    item_description: "One-time payment. Linkhub Premium is unlocked permanently on this account.",
    custom_str1: user.id,
    custom_str2: "premium_lifetime",
    email_confirmation: "1",
  };
  fields.signature = generateSignature(fields, config.passphrase);
  return fields;
}

export function buildMockItnPayload(input: {
  paymentId: string;
  userId: string;
  amountZar: string;
  merchantId: string;
  passphrase?: string;
  email?: string;
  status?: "COMPLETE" | "CANCELLED";
  pfPaymentId?: string;
}): PayfastItnPayload {
  const fields: Record<string, string> = {
    m_payment_id: input.paymentId,
    pf_payment_id: input.pfPaymentId || `mock-${Date.now()}`,
    payment_status: input.status || "COMPLETE",
    item_name: "Linkhub Premium - lifetime unlock",
    item_description: "One-time payment. Linkhub Premium is unlocked permanently on this account.",
    amount_gross: Number(input.amountZar).toFixed(2),
    amount_fee: "-0.50",
    amount_net: Math.max(0, Number(input.amountZar) - 0.5).toFixed(2),
    custom_str1: input.userId,
    custom_str2: "premium_lifetime",
    email_address: input.email || "demo@linkhub.local",
    merchant_id: input.merchantId,
  };
  fields.signature = generateSignature(fields, input.passphrase);
  const entries = Object.entries(fields) as PayfastFieldEntries;
  return { entries, fields };
}

export function profileShareUrl(username: string): string {
  return profileUrl(username);
}
