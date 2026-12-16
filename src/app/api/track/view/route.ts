import { NextResponse } from "next/server";
import { recordEvent } from "@/lib/analytics";
import { AppError } from "@/lib/errors";
import { jsonError, jsonOk, readJson, requireSameOrigin } from "@/lib/http";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { normalizeReferralSource } from "@/lib/url";
import { getUserByUsername } from "@/lib/users";
import { trackViewSchema } from "@/lib/validation";

const REF_COOKIE = "linkhub_ref";

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const ip = getClientIp(request);
    await enforceRateLimit(`view:ip:${ip}`, 180, 60 * 60);

    const input = await readJson(request, trackViewSchema);
    await enforceRateLimit(`view:${ip}:${input.username}`, 12, 60 * 60);

    const profile = await getUserByUsername(input.username);
    if (!profile || !profile.isPublished) return jsonOk({ ok: true });

    const source = normalizeReferralSource(input.source);
    await recordEvent({ userId: profile.id, type: "view", referrerHost: source });

    const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    const secure = Boolean(process.env.VERCEL) || (process.env.NEXT_PUBLIC_APP_URL || "").startsWith("https://");
    if (source) {
      response.cookies.set(REF_COOKIE, source, {
        httpOnly: true,
        sameSite: "lax",
        secure,
        path: "/",
        maxAge: 60 * 60,
      });
    }
    return response;
  } catch (error) {
    if (error instanceof AppError) return jsonError(error);
    // A failed analytics beacon must never interrupt the public page.
    console.error("[linkhub:view]", error);
    return jsonOk({ ok: true });
  }
}
