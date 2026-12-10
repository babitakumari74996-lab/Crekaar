import Link from "next/link";
import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { Badge, ButtonLink, EmptyState } from "@/components/ui";
import { getSessionUser } from "@/lib/auth";
import { formatDate, formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const user = await getSessionUser();
  if (!user) return null;
  const orders = await db.select().from(t.orders).where(eq(t.orders.userId, user.id)).orderBy(desc(t.orders.createdAt));
  const items = orders.length
    ? await db.select().from(t.orderItems).where(inArray(t.orderItems.orderId, orders.map((o) => o.id)))
    : [];

  return (
    <div>
      <h2 className="font-display text-2xl">Orders</h2>
      <p className="mt-1 text-sm text-graphite">Order history, payment status and progress. Carrier tracking is AWAITING CONFIGURATION.</p>
      {orders.length ? (
        <ul className="mt-6 space-y-4">
          {orders.map((order) => {
            const lines = items.filter((i) => i.orderId === order.id);
            return (
              <li key={order.id} className="border border-ink/10 bg-paper p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link href={`/account/orders/${order.orderNumber}`} className="font-display text-lg hover:text-brass-deep">{order.orderNumber}</Link>
                    <p className="text-xs text-graphite/70">Placed {formatDate(order.createdAt)} · {lines.length} item{lines.length === 1 ? "" : "s"}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{order.status}</Badge>
                    <Badge tone={order.paymentStatus === "paid" ? "olive" : "brass"}>{order.paymentStatus}</Badge>
                    <span className="text-sm tabular-nums">{formatINR(order.totalAmount)}</span>
                  </div>
                </div>
                <ul className="mt-2 text-xs text-graphite">
                  {lines.map((line) => (
                    <li key={line.id}>{line.productName} × {line.quantity}</li>
                  ))}
                </ul>
                <Link href={`/account/orders/${order.orderNumber}`} className="mt-3 inline-block text-xs uppercase tracking-[0.12em] underline">View order →</Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState className="mt-6" title="No orders yet" body="Your Crekaar orders will appear here once you place one." action={<ButtonLink href="/shop" size="sm">Browse furniture</ButtonLink>} />
      )}
    </div>
  );
}
