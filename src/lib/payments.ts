import { dbAll, dbOne, getDb } from "./db";
import { AppError } from "./errors";
import { getPayfastAmountZar, amountToCents } from "./payfast";
import type { Payment } from "./types";

type Row = Record<string, unknown>;

function mapPayment(row: Row): Payment {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    amountCents: Number(row.amount_cents),
    currency: String(row.currency),
    status: String(row.status) as Payment["status"],
    pfPaymentId: row.pf_payment_id === null || row.pf_payment_id === undefined ? null : String(row.pf_payment_id),
    periodStart: row.period_start === null || row.period_start === undefined ? null : Number(row.period_start),
    periodEnd: row.period_end === null || row.period_end === undefined ? null : Number(row.period_end),
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at),
  };
}

export async function createPendingPayment(userId: string, amountCents?: number): Promise<Payment> {
  const now = Date.now();
  const id = crypto.randomUUID();
  const cents = amountCents ?? amountToCents(getPayfastAmountZar());
  await (await getDb()).execute({
    sql: `INSERT INTO payments (id, user_id, amount_cents, currency, status, created_at, updated_at)
          VALUES (?, ?, ?, 'ZAR', 'pending', ?, ?)`,
    args: [id, userId, cents, now, now],
  });
  const payment = await getPaymentForUser(id, userId);
  if (!payment) throw new Error("Payment could not be created.");
  return payment;
}

export async function getPayment(id: string): Promise<Payment | null> {
  const row = await dbOne<Row>("SELECT * FROM payments WHERE id = ? LIMIT 1", [id]);
  return row ? mapPayment(row) : null;
}

export async function getPaymentForUser(id: string, userId: string): Promise<Payment | null> {
  const row = await dbOne<Row>("SELECT * FROM payments WHERE id = ? AND user_id = ? LIMIT 1", [id, userId]);
  return row ? mapPayment(row) : null;
}

export async function listPayments(userId: string): Promise<Payment[]> {
  const rows = await dbAll<Row>("SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC LIMIT 50", [
    userId,
  ]);
  return rows.map(mapPayment);
}

/**
 * Idempotently marks a payment complete and unlocks Premium permanently.
 * Both the verified Payfast ITN and the local-only simulator call this.
 */
export async function completePayment(input: {
  paymentId: string;
  pfPaymentId: string;
  pfToken?: string | null;
  paidAmountCents: number;
}): Promise<{ alreadyProcessed: boolean; userId: string; periodEnd: number | null }> {
  const db = await getDb();
  const tx = await db.transaction("write");
  try {
    const paymentResult = await tx.execute({
      sql: "SELECT * FROM payments WHERE id = ? LIMIT 1",
      args: [input.paymentId],
    });
    const paymentRow = paymentResult.rows[0];
    if (!paymentRow) throw new AppError(404, "Payment not found.");

    if (String(paymentRow.status) === "complete") {
      await tx.commit();
      return {
        alreadyProcessed: true,
        userId: String(paymentRow.user_id),
        periodEnd: paymentRow.period_end === null ? null : Number(paymentRow.period_end),
      };
    }

    if (String(paymentRow.status) === "failed") throw new AppError(409, "This payment is no longer payable.");
    if (Number(paymentRow.amount_cents) !== input.paidAmountCents) {
      throw new AppError(400, "Payment amount does not match the order.");
    }

    const userResult = await tx.execute({
      sql: "SELECT id FROM users WHERE id = ? LIMIT 1",
      args: [paymentRow.user_id],
    });
    const userRow = userResult.rows[0];
    if (!userRow) throw new AppError(404, "Account not found.");

    const now = Date.now();
    await tx.execute({
      sql: `UPDATE payments
            SET status = 'complete', pf_payment_id = ?, pf_token = ?, period_start = ?, period_end = NULL, updated_at = ?
            WHERE id = ?`,
      args: [input.pfPaymentId, input.pfToken ?? null, now, now, input.paymentId],
    });
    await tx.execute({
      sql: "UPDATE users SET plan = 'premium', premium_until = NULL, updated_at = ? WHERE id = ?",
      args: [now, userRow.id],
    });
    await tx.commit();
    return { alreadyProcessed: false, userId: String(userRow.id), periodEnd: null };
  } catch (error) {
    await tx.rollback().catch(() => undefined);
    throw error;
  }
}

export async function cancelPendingPayment(paymentId: string): Promise<void> {
  await (await getDb()).execute({
    sql: "UPDATE payments SET status = 'cancelled', updated_at = ? WHERE id = ? AND status = 'pending'",
    args: [Date.now(), paymentId],
  });
}

export async function markLatestPendingCancelled(userId: string): Promise<void> {
  await (await getDb()).execute({
    sql: "UPDATE payments SET status = 'cancelled', updated_at = ? WHERE user_id = ? AND status = 'pending'",
    args: [Date.now(), userId],
  });
}
