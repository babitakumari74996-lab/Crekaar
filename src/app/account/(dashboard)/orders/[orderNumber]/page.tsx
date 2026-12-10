import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { Badge } from "@/components/ui";
import { getSessionUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { formatDateTime, formatINR, whatsappHref } from "@/lib/utils";
import { WHATSAPP_MESSAGES } from "@/lib/toast";

export const dynamic = "force-dynamic";

const TIMELINE = ["placed", "confirmed", "processing", "ready", "shipped", "delivered"];

export default async function AccountOrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const [user, settings] = await Promise.all([getSessionUser(), getSettings()]);
  if (!user) return null;
  const rows = await db
    .select()
    .from(t.orders)
    .where(and(eq(t.orders.orderNumber, orderNumber), eq(t.orders.userId, user.id)))
    .limit(1);
  const order = rows[0];
  if (!order) notFound();
  const [items, payments] = await Promise.all([
    db.select().from(t.orderItems).where(eq(t.orderItems.orderId, order.id)),
    db.select().from(t.payments).where(eq(t.payments.orderId, order.id)),
  ]);
  const address = order.shippingAddress as Record<string, string> | null;

  return (
    <div>
      <Link href="/account/orders" className="text-xs uppercase tracking-[0.12em] underline">← All orders</Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl">{order.orderNumber}</h2>
          <p className="text-sm text-graphite">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          <Badge>{order.status}</Badge>
          <Badge tone={order.paymentStatus === "paid" ? "olive" : "brass"}>{order.paymentStatus}</Badge>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="border border-ink/10 bg-paper p-4 text-sm">
          <p className="text-[0.65rem] uppercase tracking-[0.14em] text-graphite/60">Shipping address</p>
          {address ? (
            <p className="mt-2 text-graphite">
              {address.fullName}<br />{address.line1}{address.line2 ? `, ${address.line2}` : ""}<br />
              {address.city}, {address.state} {address.pincode}<br />{address.phone}
            </p>
          ) : <p className="mt-2 text-graphite">Not recorded.</p>}
        </div>
        <div className="border border-ink/10 bg-paper p-4 text-sm">
          <p className="text-[0.65rem] uppercase tracking-[0.14em] text-graphite/60">Payment</p>
          <p className="mt-2 capitalize text-graphite">{order.paymentStatus.replace(/_/g, " ")}</p>
          {payments[0] ? (
            <p className="mt-1 text-xs text-graphite/70">
              {payments[0].provider} · {payments[0].status}{payments[0].signatureVerified ? " · signature verified" : ""}
            </p>
          ) : <p className="mt-1 text-xs text-graphite/70">Cash on Delivery / Enquiry — no online payment record.</p>}
          <p className="mt-2 text-xs text-graphite/70">Delivery estimate: {settings.delivery_estimate_text || "AWAITING CONFIGURATION"}</p>
        </div>
      </div>

      <ul className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
            <span>{item.productName}{item.variantName ? ` — ${item.variantName}` : ""} × {item.quantity}</span>
            <span className="tabular-nums">{formatINR(item.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-4 space-y-1.5 text-sm">
        <div className="flex justify-between"><dt className="text-graphite">Subtotal</dt><dd>{formatINR(order.subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-graphite">Shipping</dt><dd>{Number(order.shippingAmount) ? formatINR(order.shippingAmount) : "Not configured"}</dd></div>
        <div className="flex justify-between"><dt className="text-graphite">GST</dt><dd>{Number(order.taxAmount) ? formatINR(order.taxAmount) : "Not configured"}</dd></div>
        <div className="flex justify-between border-t border-ink/10 pt-2 font-medium"><dt>Total</dt><dd>{formatINR(order.totalAmount)}</dd></div>
      </dl>

      <div className="mt-6">
        <p className="text-[0.65rem] uppercase tracking-[0.14em] text-graphite/60">Status timeline</p>
        <ol className="mt-2 flex flex-wrap gap-2 text-xs">
          {TIMELINE.map((status, i) => {
            const active = TIMELINE.indexOf(order.status) >= i;
            return (
              <li key={status} className={active ? "border border-olive bg-olive/10 px-2 py-1 capitalize text-olive" : "border border-ink/15 px-2 py-1 capitalize text-graphite/60"}>
                {status}
              </li>
            );
          })}
        </ol>
        <p className="mt-2 text-xs text-graphite/60">Carrier tracking is AWAITING CONFIGURATION. Statuses are maintained internally by the Crekaar team.</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={whatsappHref(WHATSAPP_MESSAGES.order(order.orderNumber), settings.whatsapp_number)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center border border-olive/40 bg-olive/10 px-4 text-xs uppercase tracking-[0.12em] text-olive"
        >
          Order support on WhatsApp
        </a>
        <Link href="/returns-cancellation-policy" className="inline-flex min-h-11 items-center border border-ink/15 px-4 text-xs uppercase tracking-[0.12em]">Returns policy (template)</Link>
      </div>
    </div>
  );
}
