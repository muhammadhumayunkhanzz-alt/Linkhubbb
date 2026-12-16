import { burnPasswordTime, createSession, verifyPassword } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { jsonError, jsonOk, readJson, requireSameOrigin } from "@/lib/http";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { getUserForLogin } from "@/lib/users";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const ip = getClientIp(request);
    await enforceRateLimit(`login:ip:${ip}`, 30, 15 * 60);

    const input = await readJson(request, loginSchema);
    const email = input.email.toLowerCase();
    await enforceRateLimit(`login:email:${email}`, 8, 15 * 60);

    const user = await getUserForLogin(email);
    if (!user) {
      await burnPasswordTime(input.password);
      throw new AppError(401, "Email or password is incorrect.");
    }
    const valid = await verifyPassword(input.password, user.passwordHash);
    if (!valid) throw new AppError(401, "Email or password is incorrect.");

    await createSession(user.id);
    return jsonOk({ ok: true, user: { name: user.name, username: user.username } });
  } catch (error) {
    return jsonError(error);
  }
}
