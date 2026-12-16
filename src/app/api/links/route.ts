import { getCurrentUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { jsonError, jsonOk, readJson, requireSameOrigin } from "@/lib/http";
import { createLink } from "@/lib/links";
import { enforceRateLimit } from "@/lib/rate-limit";
import { isMailtoUrl, normalizeLinkUrl } from "@/lib/url";
import { createLinkSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");
    await enforceRateLimit(`links-write:${user.id}`, 120, 10 * 60);

    const input = await readJson(request, createLinkSchema);
    const url = normalizeLinkUrl(input.url);
    if (!url) throw new AppError(400, "Enter a valid http(s) link, or use the Email type for a mailto: address.");
    if (isMailtoUrl(url) && input.kind !== "mail") {
      throw new AppError(400, "Choose the Email link type to use a mailto: address.");
    }

    const link = await createLink(user.id, user.plan, {
      kind: input.kind,
      title: input.title,
      url,
      description: input.description,
      isActive: input.isActive,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
    });
    return jsonOk({ ok: true, link }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
