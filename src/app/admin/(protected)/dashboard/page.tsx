import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { Badge } from "@/components/ui";
import { formatDateTime, formatINR } from "@/lib/utils";
import { getSettings, paywallStatus } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [settings, paywall, counts, recentOrders, recentEnquiries, recentConsultations] = await Promise.all([
    getSettings(),
    paywallStatus(),
    (async () => {
      const [orders, pending, products, lowStock, enquiries, consultations, customers] = await Promise.all([
        db.select({ count: sql<number>`count(*)::int` }).from(t.orders),
        db.select({ count: sql<number>`count(*)::int` }).from(t.orders).where(eq(t.orders.status, "placed")),
        db.select({ count: sql<number>`count(*)::int` }).from(t.products),
        db.select({ count: sql<number>`count(*)::int` }).from(t.products).where(sql`stock_quantity is not null and stock_quantity <= 2`),
        db.select({ count: sql<number>`count(*)::int` }).from(t.customEnquiries).where(eq(t.customEnquiries.status, "new")),
        db.select({ count: sql<number>`count(*)::int` }).from(t.consultationRequests).where(eq(t.consultationRequests.status, "pending")),
        db.select({ count: sql<number>`count(*)::int` }).from(t.users).where(eq(t.users.role, "customer")),
      ]);
      return { orders: orders[0].count, pending: pending[0].count, products: products[0].count, lowStock: lowStock[0].count, enquiries: enquiries[0].count, consultations: consultations[0].count, customers: customers[0].count };
    })(),
    db.select().from(t.orders).orderBy(desc(t.orders.createdAt)).limit(6),
    db.select().from(t.customEnquiries).orderBy(desc(t.customEnquiries.createdAt)).limit(4),
    db.select().from(t.consultationRequests).orderBy(desc(t.consultationRequests.createdAt)).limit(4),
  ]);

  const revenue = await db
    .select({ total: sql<string>`coalesce(sum(total_amount), 0)` })
    .from(t.orders)
    .where(eq(t.orders.paymentStatus, "paid"));
  const paidRevenue = Number(revenue[0]?.total ?? 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Overview</h1>
          <p className="mt-1 text-sm text-graphite">Everything that needs attention, without invented business claims.</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Link href="/admin/products/new" className="border border-ink px-3 py-2 uppercase tracking-[0.1em]">Add product</Link>
          <Link href="/admin/enquiries" className="border border-ink/20 px-3 py-2 uppercase tracking-[0.1em]">Enquiries</Link>
          <Link href="/admin/settings" className="border border-ink/20 px-3 py-2 uppercase tracking-[0.1em]">Settings</Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total orders", value: counts.orders },
          { label: "Pending orders", value: counts.pending },
          { label: "New custom enquiries", value: counts.enquiries },
          { label: "Pending consultations", value: counts.consultations },
          { label: "Products", value: counts.products },
          { label: "Low stock (≤2)", value: counts.lowStock },
          { label: "Customers", value: counts.customers },
          { label: "Paid revenue", value: `₹${paidRevenue.toLocaleString("en-IN")}` },
        ].map((card) => (
          <div key={card.label} className="border border-ink/10 bg-paper p-4">
            <p className="text-[0.62rem] uppercase tracking-[0.12em] text-graphite/60">{card.label}</p>
            <p className="mt-1 font-display text-2xl tabular-nums">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="border border-ink/10 bg-paper p-3 text-xs">
          <p className="uppercase tracking-[0.12em] text-graphite/60">Demo catalogue</p>
          <p className={settings.demo_mode === "true" ? "mt-1 text-clay" : "mt-1 text-olive"}>{settings.demo_mode === "true" ? "Enabled — placeholders visible" : "Disabled — demo hidden"}</p>
        </div>
        <div className="border border-ink/10 bg-paper p-3 text-xs">
          <p className="uppercase tracking-[0.12em] text-graphite/60">Razorpay</p>
          <p className={paywall.razorpayConfigured ? "mt-1 text-olive" : "mt-1 text-clay"}>{paywall.razorpayConfigured ? "Configured" : "AWAITING CONFIGURATION"}</p>
        </div>
        <div className="border border-ink/10 bg-paper p-3 text-xs">
          <p className="uppercase tracking-[0.12em] text-graphite/60">Email notifications</p>
          <p className={settings.notification_email ? "mt-1 text-olive" : "mt-1 text-clay"}>{settings.notification_email ? settings.notification_email : "AWAITING CONFIGURATION"}</p>
        </div>
      </div>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl">Recent orders</h2>
          <Link href="/admin/orders" className="text-xs uppercase tracking-[0.1em] underline">All orders →</Link>
        </div>
        <div className="mt-3 overflow-x-auto border border-ink/10">
          <table className="w-full min-w-[38rem] text-left text-sm">
            <thead className="bg-stone-soft/60 text-[0.62rem] uppercase tracking-[0.12em] text-graphite">
              <tr><th className="px-3 py-2">Order</th><th className="px-3 py-2">Customer</th><th className="px-3 py-2">Placed</th><th className="px-3 py-2">Status</th><th className="px-3 py-2 text-right">Total</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/10 bg-paper">
              {recentOrders.map((order) => (
                <tr key={order.id}>
                  <td className="px-3 py-2"><Link href={`/admin/orders/${order.id}`} className="underline">{order.orderNumber}</Link>{order.isDemo ? <Badge tone="clay" className="ml-2">DEMO</Badge> : null}</td>
                  <td className="px-3 py-2">{order.customerName}<span className="block text-xs text-graphite/60">{order.phone}</span></td>
                  <td className="px-3 py-2 text-xs">{formatDateTime(order.createdAt)}</td>
                  <td className="px-3 py-2 text-xs">{order.status} / {order.paymentStatus}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatINR(order.totalAmount)}</td>
                </tr>
              ))}
              {recentOrders.length === 0 ? <tr><td colSpan={5} className="px-3 py-6 text-center text-graphite">No orders yet.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="border border-ink/10 bg-paper p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg">Latest custom enquiries</h2>
            <Link href="/admin/enquiries" className="text-xs uppercase tracking-[0.1em] underline">View</Link>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {recentEnquiries.map((enquiry) => (
              <li key={enquiry.id} className="border-b border-ink/10 pb-2">
                <p className="font-medium">{enquiry.referenceNumber} · {enquiry.furnitureType}</p>
                <p className="text-xs text-graphite/70">{enquiry.name} · {enquiry.city} · {enquiry.status}</p>
              </li>
            ))}
            {recentEnquiries.length === 0 ? <li className="text-graphite">No enquiries yet.</li> : null}
          </ul>
        </section>
        <section className="border border-ink/10 bg-paper p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg">Latest consultations</h2>
            <Link href="/admin/consultations" className="text-xs uppercase tracking-[0.1em] underline">View</Link>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {recentConsultations.map((request) => (
              <li key={request.id} className="border-b border-ink/10 pb-2">
                <p className="font-medium">{request.referenceNumber} · {request.serviceType}</p>
                <p className="text-xs text-graphite/70">{request.name} · {request.preferredDate} · {request.status}</p>
              </li>
            ))}
            {recentConsultations.length === 0 ? <li className="text-graphite">No consultation requests yet.</li> : null}
          </ul>
        </section>
      </div>
    </div>
  );
}
