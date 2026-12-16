import { getClientIp, enforceRateLimit } from "@/lib/rate-limit";
import { AppError } from "@/lib/errors";
import { jsonError, jsonOk, readJson } from "@/lib/http";
import { addLead } from "@/lib/leads";
import { getUserByUsername } from "@/lib/users";
import { leadSignupSchema } from "@/lib/validation";

/**
 * Public email signup endpoint used by the signup box on Premium pages.
 * Abuse controls: per-IP rate limit, a hidden honeypot field and quiet
 * de-duplication of repeated addresses.
 */
export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    await enforceRateLimit(`lead:ip:${ip}`, 20, 10 * 60);

    const input = await readJson(request, leadSignupSchema);

    // Honeypot filled: quietly accept and discard so bots cannot tell.
    if (input.company && input.company.trim() !== "") {
      return jsonOk({ ok: true });
    }

    const owner = await getUserByUsername(input.username);
    if (!owner || !owner.isPublished || owner.plan !== "premium" || !owner.collectEmails) {
      throw new AppError(404, "This page is not accepting email signups.");
    }

    await enforceRateLimit(`lead:user:${owner.id}`, 300, 60 * 60);
    await addLead(owner.id, input.email);
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
