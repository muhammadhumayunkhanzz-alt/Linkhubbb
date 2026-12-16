import { getCurrentUser, createSession, hashPassword } from "@/lib/auth";
import { jsonError, jsonOk, readJson, requireSameOrigin } from "@/lib/http";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { signupSchema } from "@/lib/validation";
import { createUser } from "@/lib/users";
import { AppError } from "@/lib/errors";

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const ip = getClientIp(request);
    await enforceRateLimit(`signup:ip:${ip}`, 10, 60 * 60);

    const input = await readJson(request, signupSchema);
    await enforceRateLimit(`signup:email:${input.email}`, 4, 60 * 60);

    const existing = await getCurrentUser();
    if (existing) throw new AppError(409, "You are already signed in.");

    const passwordHash = await hashPassword(input.password);
    const user = await createUser({
      name: input.name,
      username: input.username,
      email: input.email,
      passwordHash,
    });
    await createSession(user.id);
    return jsonOk({ ok: true, user: { name: user.name, username: user.username } }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
