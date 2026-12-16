import { destroySession, getCurrentUser, verifyPassword } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { jsonError, jsonOk, readJson, requireSameOrigin } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { deleteUserAccount, getPasswordHash } from "@/lib/users";
import { deleteAccountSchema } from "@/lib/validation";

export async function DELETE(request: Request) {
  try {
    requireSameOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");
    await enforceRateLimit(`account-delete:${user.id}`, 5, 30 * 60);

    const input = await readJson(request, deleteAccountSchema);
    const passwordHash = await getPasswordHash(user.id);
    if (!passwordHash) throw new AppError(404, "Account not found.");
    const valid = await verifyPassword(input.password, passwordHash);
    if (!valid) throw new AppError(400, "Your password is incorrect.");

    await deleteUserAccount(user.id);
    await destroySession();
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
