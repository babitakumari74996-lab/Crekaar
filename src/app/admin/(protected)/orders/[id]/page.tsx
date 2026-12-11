import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { OrderPanel } from "@/components/admin/order-panel";
import { Badge } from "@/components/ui";
import { refundOrderAction } from "@/app/actions/admin";
import { razorpayConfigured } from "@/lib/razorpay";
import { formatDateTime, formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  void refundOrderAction;
  const { id } = await params;
  const orderId = Number(id);
  if (!Number.isFinite(orderId)) notFound();
  const rows = await db.select().from(t.orders).where(eq(t.orders.id, orderId)).limit(1);
  const order = rows[0];
  if (!order) notFound();
  const [items, payments] = await Promise.all([
    db.select().from(t.orderItems).where(eq(t.orderItems.orderId, order.id)),
    db.select().from(t.payments).where(eq(t.payments.orderId, order.id)),
  ]);
  const address = order.shippingAddress as Record<string, string> | null;

  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="text-xs uppercase tracking-[0.12em] underline">← All orders</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">{order.orderNumber}</h1>
          <p className="text-sm text-graphite">Placed {formatDateTime(order.createdAt)} · {order.status} / {order.paymentStatus}</p>
        </div>
        {order.isDemo ? <Badge tone="clay">DEMO</Badge> : null}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="border border-ink/10 bg-paper p-4 text-sm">
          <h2 className="font-display text-lg">Customer</h2>
          <p className="mt-2">{order.customerName}</p>
          <p className="text-graphite">{order.email}</p>
          <p className="text-graphite">{order.phone}</p>
          {address ? (
            <>
              <p className="mt-3 text-[0.62rem] uppercase tracking-[0.12em] text-graphite/60">Shipping address</p>
              <p className="text-graphite">{address.line1}{address.line2 ? `, ${address.line2}` : ""}<br />{address.city}, {address.state} {address.pincode}</p>
            </>
          ) : null}
          {order.notes ? <p className="mt-3 text-xs text-graphite">Customer note: {order.notes}</p> : null}
        </div>
        <div className="border border-ink/10 bg-paper p-4 text-sm">
          <h2 className="font-display text-lg">Payment</h2>
          <p className="mt-2 capitalize">{order.paymentStatus}</p>
          {payments.length ? (
            <ul className="mt-2 space-y-1 text-xs text-graphite">
              {payments.map((payment) => (
                <li key={payment.id}>
                  {payment.provider} order {payment.providerOrderId ?? "—"} · {payment.status}
                  {payment.signatureVerified ? " · signature verified" : ""} · {formatINR(payment.amount)}
                </li>
              ))}
            </ul>
          ) : <p className="mt-1 text-xs text-graphite">No online payment record (COD / enquiry).</p>}
        </div>
      </div>

      <div className="border border-ink/10 bg-paper p-4">
        <h2 className="font-display text-lg">Items</h2>
        <ul className="mt-2 divide-y divide-ink/10 text-sm">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-2">
              <span>{item.productName}{item.variantName ? ` — ${item.variantName}` : ""} × {item.quantity}<span className="block text-xs text-graphite/60">SKU {item.sku ?? "—"}</span></span>
              <span className="tabular-nums">{formatINR(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 text-sm">
          <div className="flex justify-between"><dt className="text-graphite">Subtotal</dt><dd>{formatINR(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-graphite">Shipping</dt><dd>{formatINR(order.shippingAmount)}</dd></div>
          <div className="flex justify-between"><dt className="text-graphite">GST</dt><dd>{formatINR(order.taxAmount)}</dd></div>
          <div className="flex justify-between"><dt className="text-graphite">Discount</dt><dd>{formatINR(order.discountAmount)}</dd></div>
          <div className="flex justify-between border-t border-ink/10 pt-1 font-medium"><dt>Total</dt><dd>{formatINR(order.totalAmount)}</dd></div>
        </dl>
      </div>

      <OrderPanel
        orderId={order.id}
        status={order.status}
        paymentStatus={order.paymentStatus}
        internalNotes={order.internalNotes}
        trackingInfo={order.trackingInfo}
        razorpayConfigured={razorpayConfigured()}
      />
      <p className="text-xs text-graphite/70">Email confirmation resend is AWAITING CONFIGURATION (no email provider connected).</p>
    </div>
  );
}
