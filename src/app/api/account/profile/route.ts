import { getCurrentUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { jsonError, jsonOk, readJson, requireSameOrigin } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { normalizeAvatarUrl } from "@/lib/url";
import { updateProfile } from "@/lib/users";
import { profileSchema } from "@/lib/validation";

export async function PATCH(request: Request) {
  try {
    requireSameOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");
    await enforceRateLimit(`profile:${user.id}`, 40, 10 * 60);

    const input = await readJson(request, profileSchema);
    const avatar = normalizeAvatarUrl(input.avatarUrl);
    if (avatar === "invalid") {
      throw new AppError(400, "Enter a full http(s) URL for your profile photo, or leave it blank.");
    }

    const updated = await updateProfile(user.id, { ...input, avatarUrl: avatar ?? "" });
    return jsonOk({
      ok: true,
      user: {
        name: updated.name,
        username: updated.username,
        bio: updated.bio,
        avatarUrl: updated.avatarUrl,
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
