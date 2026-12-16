import { getCurrentUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { jsonError, jsonOk, readJson, requireSameOrigin } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { updatePageSettings } from "@/lib/users";
import { pageSettingsSchema } from "@/lib/validation";

export async function PATCH(request: Request) {
  try {
    requireSameOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");
    await enforceRateLimit(`page-settings:${user.id}`, 60, 10 * 60);

    const input = await readJson(request, pageSettingsSchema);
    if (user.plan !== "premium") {
      const usesPremiumLook =
        input.theme !== user.theme ||
        input.buttonStyle !== user.buttonStyle ||
        input.pageLayout !== user.pageLayout ||
        input.hideBranding !== user.hideBranding;
      if (usesPremiumLook) {
        throw new AppError(402, "That page style is part of Premium. Upgrade to unlock it.");
      }
    }

    const updated = await updatePageSettings(user.id, input);
    return jsonOk({ ok: true, page: updated });
  } catch (error) {
    return jsonError(error);
  }
}
