import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import * as t from "@/db/schema";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { writeAudit } from "@/lib/auth";

export const dynamic = "force-dynamic";

const schema = z.object({
  razorpay_order_id: z.string().min(4),
  razorpay_payment_id: z.string().min(4),
  razorpay_signature: z.string().min(8),
});

export async function POST(request: Request) {
  const limit = rateLimit(`verify:${clientIp(request)}`, 20, 60_000);
  if (!limit.allowed) return Response.json({ ok: false, error: { code: "RATE_LIMITED", message: "Too many attempts. Try again shortly." } }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: { code: "INVALID_BODY", message: "Invalid request body." } }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ ok: false, error: { code: "INVALID_INPUT", message: "Payment details are incomplete." } }, { status: 400 });
  }
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

  const verified = verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
  const paymentRows = await db.select().from(t.payments).where(eq(t.payments.providerOrderId, razorpay_order_id)).limit(1);
  const payment = paymentRows[0];
  if (!payment) {
    return Response.json({ ok: false, error: { code: "PAYMENT_NOT_FOUND", message: "We could not match this payment to an order." } }, { status: 404 });
  }

  if (!verified) {
    await db.update(t.payments).set({ providerSignature: razorpay_signature, status: "failed", signatureVerified: false }).where(eq(t.payments.id, payment.id));
    if (payment.orderId) await db.update(t.orders).set({ paymentStatus: "failed", updatedAt: new Date() }).where(eq(t.orders.id, payment.orderId));
    await writeAudit({ action: "payment_failed", entity: "payment", entityId: payment.id, details: { reason: "signature_mismatch" } });
    return Response.json({ ok: false, error: { code: "SIGNATURE_INVALID", message: "Payment verification failed. No order was confirmed." } }, { status: 400 });
  }

  if (payment.signatureVerified && payment.status === "captured") {
    const orderRows = payment.orderId ? await db.select().from(t.orders).where(eq(t.orders.id, payment.orderId)).limit(1) : [];
    return Response.json({ ok: true, orderNumber: orderRows[0]?.orderNumber ?? null, idempotent: true });
  }

  await db
    .update(t.payments)
    .set({ providerPaymentId: razorpay_payment_id, providerSignature: razorpay_signature, status: "captured", signatureVerified: true, verifiedAt: new Date() })
    .where(eq(t.payments.id, payment.id));

  let orderNumber: string | null = null;
  if (payment.orderId) {
    const updated = await db
      .update(t.orders)
      .set({ paymentStatus: "paid", status: "confirmed", updatedAt: new Date() })
      .where(eq(t.orders.id, payment.orderId))
      .returning();
    orderNumber = updated[0]?.orderNumber ?? null;
  }
  await writeAudit({ action: "payment_verified", entity: "payment", entityId: payment.id, details: { razorpay_payment_id } });
  return Response.json({ ok: true, orderNumber });
}
