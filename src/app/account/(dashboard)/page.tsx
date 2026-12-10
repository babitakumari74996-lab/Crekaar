import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { Badge, ButtonLink, EmptyState } from "@/components/ui";
import { getSessionUser } from "@/lib/auth";
import { formatDate, formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AccountOverviewPage() {
  const user = await getSessionUser();
  if (!user) return null;
  const [orders, enquiries, consultations, designs, wishlist] = await Promise.all([
    db.select().from(t.orders).where(eq(t.orders.userId, user.id)).orderBy(desc(t.orders.createdAt)).limit(3),
    db.select().from(t.customEnquiries).where(eq(t.customEnquiries.userId, user.id)).orderBy(desc(t.customEnquiries.createdAt)),
    db.select().from(t.consultationRequests).where(eq(t.consultationRequests.userId, user.id)).orderBy(desc(t.consultationRequests.createdAt)),
    db.select().from(t.savedRoomDesigns).where(eq(t.savedRoomDesigns.userId, user.id)).orderBy(desc(t.savedRoomDesigns.createdAt)),
    db.select().from(t.wishlistItems).where(eq(t.wishlistItems.wishlistId, -1)).limit(1),
  ]);
  void wishlist;

  return (
    <div className="space-y-12">
      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl">Recent orders</h2>
          <Link href="/account/orders" className="text-xs uppercase tracking-[0.12em] underline">All orders →</Link>
        </div>
        {orders.length ? (
          <ul className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
            {orders.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div>
                  <Link href={`/account/orders/${order.orderNumber}`} className="font-medium hover:underline">{order.orderNumber}</Link>
                  <p className="text-xs text-graphite/70">{formatDate(order.createdAt)} · {order.status} · {order.paymentStatus}</p>
                </div>
                <p className="tabular-nums">{formatINR(order.totalAmount)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState className="mt-4" title="No orders yet" body="Ready-to-order pieces and their order history will appear here." action={<ButtonLink href="/shop" size="sm">Browse furniture</ButtonLink>} />
        )}
      </section>

      <section id="enquiries">
        <h2 className="font-display text-xl">Custom enquiries</h2>
        {enquiries.length ? (
          <ul className="mt-4 space-y-3">
            {enquiries.map((enquiry) => (
              <li key={enquiry.id} className="border border-ink/10 bg-paper p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{enquiry.referenceNumber} · {enquiry.furnitureType}</p>
                  <Badge tone="brass">{enquiry.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-graphite/70">{formatDate(enquiry.createdAt)} · {enquiry.city} · {enquiry.budgetRange}</p>
                <p className="mt-2 line-clamp-2 text-graphite">{enquiry.description}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 border border-dashed border-ink/20 bg-paper p-5 text-sm text-graphite">No custom enquiries yet. Start one in the Custom Designs Studio.</p>
        )}
      </section>

      <section>
        <h2 className="font-display text-xl">Consultation requests</h2>
        {consultations.length ? (
          <ul className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
            {consultations.map((request) => (
              <li key={request.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div>
                  <p className="font-medium">{request.referenceNumber} · {request.serviceType}</p>
                  <p className="text-xs text-graphite/70">{request.preferredDate} · {request.preferredTimeSlot} · {request.city}</p>
                </div>
                <Badge>{request.status}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 border border-dashed border-ink/20 bg-paper p-5 text-sm text-graphite">
            No consultation requests. <Link href="/consultation" className="underline">Request one</Link>.
          </p>
        )}
      </section>

      <section id="designs">
        <h2 className="font-display text-xl">Saved room designs</h2>
        {designs.length ? (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {designs.map((design) => (
              <li key={design.id} className="border border-ink/10 bg-paper p-4 text-sm">
                <p className="font-medium">{design.name}</p>
                <p className="text-xs text-graphite/70">{design.roomType.replace(/-/g, " ")} · saved {formatDate(design.createdAt)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 border border-dashed border-ink/20 bg-paper p-5 text-sm text-graphite">
            No saved designs yet. <Link href="/custom-designs/room-visualizer" className="underline">Open the room visualiser</Link>.
          </p>
        )}
      </section>
    </div>
  );
}
