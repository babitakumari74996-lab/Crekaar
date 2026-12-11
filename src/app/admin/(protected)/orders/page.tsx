import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { ORDER_STATUSES } from "@/lib/order-status";
import { formatDateTime, formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const valid = status && ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number]) ? status : undefined;
  const rows = await db
    .select()
    .from(t.orders)
    .where(valid ? eq(t.orders.status, valid) : undefined)
    .orderBy(desc(t.orders.createdAt));
  const csv = [
    "order_number,customer,email,phone,status,payment_status,total,currency,created_at",
    ...rows.map((o) => [o.orderNumber, o.customerName, o.email, o.phone, o.status, o.paymentStatus, o.totalAmount, o.currency, o.createdAt.toISOString()].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")),
  ].join("\n");

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Orders</h1>
          <p className="mt-1 text-sm text-graphite">{rows.length} orders. Payment status is only set by server-side verification or COD configuration.</p>
        </div>
        <a
          href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}
          download="crekaar-orders.csv"
          className="border border-ink/20 px-4 py-2.5 text-xs uppercase tracking-[0.12em]"
        >
          Export CSV
        </a>
      </div>
      <nav aria-label="Filter by status" className="mt-4 flex flex-wrap gap-2 text-[0.65rem] uppercase tracking-[0.1em]">
        <Link href="/admin/orders" className={!valid ? "border border-ink bg-ink px-3 py-2 text-ivory" : "border border-ink/20 px-3 py-2"}>All</Link>
        {ORDER_STATUSES.map((s) => (
          <Link key={s} href={`/admin/orders?status=${s}`} className={valid === s ? "border border-ink bg-ink px-3 py-2 text-ivory" : "border border-ink/20 px-3 py-2"}>{s}</Link>
        ))}
      </nav>
      <div className="mt-5 overflow-x-auto border border-ink/10">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="bg-stone-soft/60 text-[0.62rem] uppercase tracking-[0.12em] text-graphite">
            <tr><th className="px-3 py-2">Order</th><th className="px-3 py-2">Customer</th><th className="px-3 py-2">Placed</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Payment</th><th className="px-3 py-2 text-right">Total</th></tr>
          </thead>
          <tbody className="divide-y divide-ink/10 bg-paper">
            {rows.map((order) => (
              <tr key={order.id}>
                <td className="px-3 py-2">
                  <Link href={`/admin/orders/${order.id}`} className="underline">{order.orderNumber}</Link>
                  {order.isDemo ? <Badge tone="clay" className="ml-2">DEMO</Badge> : null}
                </td>
                <td className="px-3 py-2 text-xs">{order.customerName}<span className="block text-graphite/60">{order.phone}</span></td>
                <td className="px-3 py-2 text-xs">{formatDateTime(order.createdAt)}</td>
                <td className="px-3 py-2 text-xs capitalize">{order.status}</td>
                <td className="px-3 py-2 text-xs capitalize">{order.paymentStatus}</td>
                <td className="px-3 py-2 text-right text-xs tabular-nums">{formatINR(order.totalAmount)}</td>
              </tr>
            ))}
            {rows.length === 0 ? <tr><td colSpan={6} className="px-3 py-8 text-center text-graphite">No orders with this status.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
