import {
  createSession,
  destroyAllSessions,
  getCurrentUser,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { jsonError, jsonOk, readJson, requireSameOrigin } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getPasswordHash, updatePasswordHash } from "@/lib/users";
import { passwordChangeSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");
    await enforceRateLimit(`password-change:${user.id}`, 8, 15 * 60);

    const input = await readJson(request, passwordChangeSchema);
    const currentHash = await getPasswordHash(user.id);
    if (!currentHash) throw new AppError(404, "Account not found.");
    const valid = await verifyPassword(input.currentPassword, currentHash);
    if (!valid) throw new AppError(400, "Your current password is incorrect.");

    const nextHash = await hashPassword(input.newPassword);
    await updatePasswordHash(user.id, nextHash);
    // Sign out every other session, then keep this browser signed in.
    await destroyAllSessions(user.id);
    await createSession(user.id);
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
