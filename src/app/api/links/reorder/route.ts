import { getCurrentUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { jsonError, jsonOk, readJson, requireSameOrigin } from "@/lib/http";
import { reorderLinks } from "@/lib/links";
import { enforceRateLimit } from "@/lib/rate-limit";
import { reorderSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");
    await enforceRateLimit(`links-write:${user.id}`, 120, 10 * 60);

    const input = await readJson(request, reorderSchema);
    await reorderLinks(user.id, input.ids);
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
