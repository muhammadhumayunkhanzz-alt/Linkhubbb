import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { AppError } from "./errors";
import { getBaseUrl } from "./site";

const NO_STORE = { "Cache-Control": "no-store" };

export function jsonOk<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status, headers: NO_STORE });
}

export function jsonError(error: unknown): NextResponse {
  if (error instanceof AppError) {
    return NextResponse.json({ error: error.message }, { status: error.status, headers: NO_STORE });
  }
  console.error("[linkhub:api]", error);
  return NextResponse.json(
    { error: "Something went wrong on our side. Please try again in a moment." },
    { status: 500, headers: NO_STORE },
  );
}

function normalizeHostHeader(value: string | null): string {
  if (!value) return "";
  const first = value.split(",")[0]?.trim().toLowerCase() ?? "";
  if (!first) return "";
  try {
    return new URL(`http://${first}`).host.toLowerCase();
  } catch {
    return "";
  }
}

function hostnameOf(value: string): string {
  if (!value) return "";
  try {
    return new URL(value.includes("://") ? value : `http://${value}`).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function isLoopback(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1" || hostname === "[::1]";
}

/**
 * CSRF guard for mutating API routes: the browser's Origin header must match
 * the site being served. "The site" can be the configured public URL, the
 * request's Host/X-Forwarded-Host, or a known deployment hostname that a
 * reverse proxy terminated without forwarding the original Host header
 * (Vercel deployments and the workspace preview proxy).
 */
export function requireSameOrigin(request: Request): void {
  const originHeader = request.headers.get("origin");
  const reject = (): never => {
    throw new AppError(403, "This request could not be verified. Refresh and try again.");
  };
  if (!originHeader) return reject();

  let origin: URL;
  try {
    origin = new URL(originHeader);
  } catch {
    return reject();
  }
  if (origin.protocol !== "http:" && origin.protocol !== "https:") return reject();

  const isDev = process.env.NODE_ENV !== "production";
  const allowedOrigins = new Set<string>();
  const trustedHostnames = new Set<string>();

  const trust = (url: string, allowHttp = false) => {
    try {
      const parsed = new URL(url);
      allowedOrigins.add(parsed.origin.toLowerCase());
      trustedHostnames.add(parsed.hostname.toLowerCase());
      if (allowHttp && parsed.protocol === "https:") {
        allowedOrigins.add(`http://${parsed.host}`.toLowerCase());
      }
    } catch {
      // Ignore malformed values; other sources are still checked.
    }
  };

  try {
    const base = new URL(getBaseUrl());
    allowedOrigins.add(base.origin.toLowerCase());
    trustedHostnames.add(base.hostname.toLowerCase());
  } catch {
    // Ignore a malformed configured URL; the request host is still checked.
  }

  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  const proto = forwardedProto === "http" || forwardedProto === "https" ? forwardedProto : null;

  for (const header of ["x-forwarded-host", "host"]) {
    const host = normalizeHostHeader(request.headers.get(header));
    if (!host) continue;
    const hostname = hostnameOf(host);
    const local = isLoopback(hostname);
    trustedHostnames.add(hostname);
    if (proto) allowedOrigins.add(`${proto}://${host}`);
    else if (local) allowedOrigins.add(`http://${host}`);
    else if (isDev) allowedOrigins.add(`https://${host}`);
    // Local and dev traffic may arrive over either scheme (preview proxies
    // terminate TLS and may or may not forward X-Forwarded-Proto).
    if (local || isDev) {
      allowedOrigins.add(`http://${host}`);
      allowedOrigins.add(`https://${host}`);
    }
  }

  // Hostnames where a proxy terminates TLS and rewrites Host to the internal
  // address. Vercel sets these automatically for deployments; the workspace
  // preview runner sets FREECODE_PREVIEW_HOST.
  const deployedHosts = [
    process.env.FREECODE_PREVIEW_HOST,
    process.env.VERCEL_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
  ];
  for (const value of deployedHosts) {
    const host = normalizeHostHeader(value ?? null);
    if (!host) continue;
    trust(`https://${host}`);
    if (isDev) trust(`http://${host}`);
  }

  const originHost = origin.host.toLowerCase();
  const originHostname = origin.hostname.toLowerCase();
  let valid = allowedOrigins.has(originHost) || allowedOrigins.has(origin.origin.toLowerCase());

  if (!valid && trustedHostnames.has(originHostname) && (origin.protocol === "https:" || isDev)) {
    // Same hostname, different port (for example a proxy that forwards its
    // own port in Host). Scheme still has to be https in production.
    valid = true;
  }

  if (!valid && isDev && origin.protocol === "https:" && originHostname.endsWith(".freecode.build")) {
    // Workspace preview tunnel hostname in development.
    valid = true;
  }

  if (!valid) {
    if (isDev) {
      console.warn("[linkhub:origin] rejected", {
        origin: origin.origin,
        host: request.headers.get("host"),
        forwardedHost: request.headers.get("x-forwarded-host"),
        forwardedProto: request.headers.get("x-forwarded-proto"),
        previewHost: process.env.FREECODE_PREVIEW_HOST ?? null,
      });
    }
    return reject();
  }
}

export async function readJson<T>(request: Request, schema: ZodType<T>): Promise<T> {
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw new AppError(415, "Expected a JSON request.");
  }
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 32_768) throw new AppError(413, "That request is too large.");

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw new AppError(400, "That request could not be read.");
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message || "Please check your details and try again.");
  }
  return parsed.data;
}
