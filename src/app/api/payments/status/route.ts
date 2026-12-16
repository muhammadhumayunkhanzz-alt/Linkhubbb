import { getCurrentUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { jsonError, jsonOk } from "@/lib/http";
import { getPaymentForUser } from "@/lib/payments";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError(401, "Please sign in to continue.");

    const id = new URL(request.url).searchParams.get("id") || "";
    if (!id) throw new AppError(400, "Missing payment reference.");
    const payment = await getPaymentForUser(id, user.id);
    if (!payment) throw new AppError(404, "Payment not found.");

    return jsonOk({
      payment: {
        id: payment.id,
        status: payment.status,
        amountCents: payment.amountCents,
        currency: payment.currency,
        periodEnd: payment.periodEnd,
      },
      plan: user.plan,
      premiumUntil: user.premiumUntil,
    });
  } catch (error) {
    return jsonError(error);
  }
}
