import { getCurrentUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { jsonError, jsonOk, requireSameOrigin } from "@/lib/http";
import { deleteLead } from "@/lib/leads";
import { enforceRateLimit } from "@/lib/rate-limit";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, context: Context) {
  try {
    requireSameOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");
    if (user.plan !== "premium") {
      throw new AppError(402, "Email signups are part of Premium. Upgrade to unlock them.");
    }
    await enforceRateLimit(`lead-delete:${user.id}`, 240, 10 * 60);

    const { id } = await context.params;
    const removed = await deleteLead(user.id, id);
    if (!removed) throw new AppError(404, "That signup could not be found.");
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
