import { getCurrentUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { jsonError, jsonOk, requireSameOrigin } from "@/lib/http";
import { buildCheckoutFields, getPayfastConfig } from "@/lib/payfast";
import { createPendingPayment } from "@/lib/payments";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");
    await enforceRateLimit(`payfast:checkout:${user.id}`, 10, 10 * 60);

    const config = getPayfastConfig();
    if (!config.enabled) {
      throw new AppError(
        503,
        "Payfast is not connected yet. Add the Payfast merchant details to the environment to accept payments.",
      );
    }

    const payment = await createPendingPayment(user.id, config.amountCents);
    const fields = buildCheckoutFields({
      config,
      paymentId: payment.id,
      user: { id: user.id, name: user.name, email: user.email },
    });

    // Send the fields as ordered [name, value] pairs so the browser can post
    // them to Payfast in exactly the order the signature was built from.
    return jsonOk({
      ok: true,
      action: config.processUrl,
      fields: Object.entries(fields).map(([name, value]) => [name, String(value)]),
      paymentId: payment.id,
    });
  } catch (error) {
    return jsonError(error);
  }
}
