import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { writeAudit } from "@/lib/auth";

export const dynamic = "force-dynamic";

type RazorpayWebhook = {
  event?: string;
  payload?: {
    payment?: { entity?: { id?: string; order_id?: string; status?: string; amount?: number } };
    order?: { entity?: { id?: string } };
  };
};

export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  if (!verifyWebhookSignature(raw, signature)) {
    return Response.json({ ok: false, error: { code: "INVALID_SIGNATURE", message: "Webhook signature verification failed." } }, { status: 400 });
  }

  let event: RazorpayWebhook;
  try {
    event = JSON.parse(raw) as RazorpayWebhook;
  } catch {
    return Response.json({ ok: false, error: { code: "INVALID_BODY", message: "Invalid JSON." } }, { status: 400 });
  }

  const eventId = request.headers.get("x-razorpay-event-id") || `${event.event ?? "unknown"}:${event.payload?.payment?.entity?.id ?? "na"}`;
  const duplicate = await db.select({ id: t.payments.id }).from(t.payments).where(eq(t.payments.eventId, eventId)).limit(1);
  if (duplicate.length) {
    await writeAudit({ action: "webhook_duplicate", entity: "payment", entityId: duplicate[0].id, details: { eventId } });
    return Response.json({ ok: true, idempotent: true });
  }

  const paymentEntity = event.payload?.payment?.entity;
  const providerOrderId = paymentEntity?.order_id ?? event.payload?.order?.entity?.id;
  const providerPaymentId = paymentEntity?.id;

  if (!providerOrderId) {
    return Response.json({ ok: true, ignored: true });
  }

  const rows = await db.select().from(t.payments).where(eq(t.payments.providerOrderId, providerOrderId)).limit(1);
  const payment = rows[0];
  if (!payment) return Response.json({ ok: true, unmatched: true });

  await db
    .update(t.payments)
    .set({ eventId, rawPayload: event as unknown as Record<string, unknown>, providerPaymentId: providerPaymentId ?? payment.providerPaymentId })
    .where(eq(t.payments.id, payment.id));

  if (event.event === "payment.captured" || event.event === "order.paid") {
    if (payment.orderId) {
      await db
        .update(t.orders)
        .set({ paymentStatus: "paid", status: "confirmed", updatedAt: new Date() })
        .where(eq(t.orders.id, payment.orderId));
    }
    await db.update(t.payments).set({ status: "captured", verifiedAt: new Date() }).where(eq(t.payments.id, payment.id));
  } else if (event.event === "payment.failed") {
    if (payment.orderId) {
      await db.update(t.orders).set({ paymentStatus: "failed", updatedAt: new Date() }).where(eq(t.orders.id, payment.orderId));
    }
    await db.update(t.payments).set({ status: "failed" }).where(eq(t.payments.id, payment.id));
  } else if (event.event === "refund.processed") {
    if (payment.orderId) {
      await db.update(t.orders).set({ paymentStatus: "refunded", updatedAt: new Date() }).where(eq(t.orders.id, payment.orderId));
    }
    await db.update(t.payments).set({ status: "refunded" }).where(eq(t.payments.id, payment.id));
  }

  await writeAudit({ action: `webhook_${event.event ?? "unknown"}`, entity: "payment", entityId: payment.id, details: { eventId } });
  return Response.json({ ok: true });
}
