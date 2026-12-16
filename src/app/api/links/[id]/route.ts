import { getCurrentUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { jsonError, jsonOk, readJson, requireSameOrigin } from "@/lib/http";
import { deleteLink, getLinkForUser, updateLink } from "@/lib/links";
import { enforceRateLimit } from "@/lib/rate-limit";
import { isMailtoUrl, normalizeLinkUrl } from "@/lib/url";
import { updateLinkSchema } from "@/lib/validation";
import type { LinkInput } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  try {
    requireSameOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");
    await enforceRateLimit(`links-write:${user.id}`, 120, 10 * 60);

    const { id } = await context.params;
    const existing = await getLinkForUser(id, user.id);
    if (!existing) throw new AppError(404, "That link could not be found.");

    const input = await readJson(request, updateLinkSchema);
    const nextUrl = input.url !== undefined ? normalizeLinkUrl(input.url) : existing.url;
    if (!nextUrl) throw new AppError(400, "Enter a valid http(s) link, or use the Email type for a mailto: address.");

    const next: LinkInput = {
      kind: input.kind ?? existing.kind,
      title: input.title ?? existing.title,
      url: nextUrl,
      description: input.description ?? existing.description,
      isActive: input.isActive ?? existing.isActive,
      startsAt: input.startsAt !== undefined ? input.startsAt : existing.startsAt,
      endsAt: input.endsAt !== undefined ? input.endsAt : existing.endsAt,
    };
    if (isMailtoUrl(next.url) && next.kind !== "mail") {
      throw new AppError(400, "Choose the Email link type to use a mailto: address.");
    }
    if (next.startsAt !== null && next.endsAt !== null && next.endsAt <= next.startsAt) {
      throw new AppError(400, "The end time must be after the start time.");
    }

    const link = await updateLink(user.id, id, next);
    return jsonOk({ ok: true, link });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request, context: Context) {
  try {
    requireSameOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");
    await enforceRateLimit(`links-write:${user.id}`, 120, 10 * 60);

    const { id } = await context.params;
    await deleteLink(user.id, id);
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
