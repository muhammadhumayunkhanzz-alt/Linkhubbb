import { getCurrentUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { jsonError, jsonOk, readJson, requireSameOrigin } from "@/lib/http";
import { updateLeadSettings } from "@/lib/leads";
import { enforceRateLimit } from "@/lib/rate-limit";
import { leadSettingsSchema } from "@/lib/validation";

export async function PATCH(request: Request) {
  try {
    requireSameOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");
    await enforceRateLimit(`lead-settings:${user.id}`, 60, 10 * 60);

    if (user.plan !== "premium") {
      throw new AppError(402, "The email signup box is part of Premium. Upgrade to unlock it.");
    }

    const input = await readJson(request, leadSettingsSchema);
    await updateLeadSettings(user.id, input);
    return jsonOk({ ok: true, settings: { collectEmails: input.collectEmails, emailHeadline: input.emailHeadline } });
  } catch (error) {
    return jsonError(error);
  }
}
