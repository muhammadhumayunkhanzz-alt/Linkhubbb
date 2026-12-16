import { getCurrentUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { jsonError, jsonOk, requireSameOrigin } from "@/lib/http";
import { getPayfastConfig, isMockItnEnabled } from "@/lib/payfast";
import { completePayment, createPendingPayment } from "@/lib/payments";
import { enforceRateLimit } from "@/lib/rate-limit";

/**
 * Local-development simulator. It uses the same plan-extension code as a
 * verified Payfast ITN, but is hidden and rejected outside `next dev`.
 */
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    if (!isMockItnEnabled()) throw new AppError(404, "Not available.");

    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");
    await enforceRateLimit(`payfast:mock:${user.id}`, 12, 10 * 60);

    const amountCents = getPayfastConfig().amountCents;
    const payment = await createPendingPayment(user.id, amountCents);
    const result = await completePayment({
      paymentId: payment.id,
      pfPaymentId: `mock_${Date.now()}`,
      paidAmountCents: amountCents,
    });

    return jsonOk({ ok: true, simulated: true, plan: "premium", periodEnd: result.periodEnd });
  } catch (error) {
    return jsonError(error);
  }
}
