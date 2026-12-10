import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { Badge, ButtonLink } from "@/components/ui";
import { getSessionUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { formatDateTime, formatINR, whatsappHref } from "@/lib/utils";
import { WHATSAPP_MESSAGES } from "@/lib/toast";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order received",
  robots: { index: false, follow: false },
};

const TIMELINE = ["placed", "confirmed", "processing", "ready", "shipped", "delivered"];

export default async function CheckoutSuccessPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const [settings, user] = await Promise.all([getSettings(), getSessionUser()]);
  const rows = await db.select().from(t.orders).where(eq(t.orders.orderNumber, orderId)).limit(1);
  const order = rows[0];
  if (!order) notFound();
  const items = await db.select().from(t.orderItems).where(eq(t.orderItems.orderId, order.id));
  const payments = await db.select().from(t.payments).where(eq(t.payments.orderId, order.id));
  const address = order.shippingAddress as Record<string, string> | null;
  const isOwner = user?.id === order.userId;

  return (
    <div className="container-editorial py-12 md:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow text-brass-deep">Order {order.orderNumber}</p>
        <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)]">
          {order.paymentStatus === "paid" ? "Payment verified — order confirmed" : order.paymentStatus === "cod" ? "Order received" : "Order awaiting payment"}
        </h1>
        <p className="mt-3 text-sm text-graphite">
          Received {formatDateTime(order.createdAt)}.{" "}
          {order.paymentStatus === "paid"
            ? "Your payment was verified on our server."
            : order.paymentStatus === "cod"
              ? "Cash on Delivery / Enquiry — our team will contact you to confirm the order and payment arrangement."
              : "We have not verified a payment yet. If money was debited, contact us on WhatsApp with this order number."}
        </p>

        <div className="mt-8 grid gap-6 border border-ink/10 bg-paper p-6 md:grid-cols-2">
          <div>
            <p className="text-[0.65rem] uppercase tracking-[0.14em] text-graphite/60">Contact</p>
            <p className="mt-1 text-sm">{order.customerName}</p>
            <p className="text-sm text-graphite">{order.phone} · {isOwner ? order.email : maskEmail(order.email)}</p>
            {address ? (
              <>
                <p className="mt-4 text-[0.65rem] uppercase tracking-[0.14em] text-graphite/60">Ship to</p>
                <p className="mt-1 text-sm text-graphite">
                  {address.line1}{address.line2 ? `, ${address.line2}` : ""}<br />
                  {address.city}, {address.state} {address.pincode}
                </p>
              </>
            ) : null}
          </div>
          <div>
            <p className="text-[0.65rem] uppercase tracking-[0.14em] text-graphite/60">Payment</p>
            <p className="mt-1 text-sm capitalize">{order.paymentStatus.replace(/_/g, " ")} · {order.deliveryMethod === "enquiry" ? "Enquiry" : "Standard"}</p>
            <p className="mt-4 text-[0.65rem] uppercase tracking-[0.14em] text-graphite/60">Status</p>
            <p className="mt-1 text-sm capitalize">{order.status.replace(/_/g, " ")}</p>
            {payments[0] ? <p className="mt-3 text-xs text-graphite/70">Razorpay order {payments[0].providerOrderId} · {payments[0].status}{payments[0].signatureVerified ? " · signature verified" : ""}</p> : null}
            <p className="mt-4 text-xs text-graphite/70">
              Delivery timing: {settings.delivery_estimate_text || "AWAITING BUSINESS CONFIGURATION — we will confirm directly."}
            </p>
          </div>
        </div>

        <ul className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span>
                {item.productName}
                {item.variantName ? <span className="text-graphite/70"> — {item.variantName}</span> : null}
                <span className="text-graphite/70"> × {item.quantity}</span>
              </span>
              <span className="tabular-nums">{formatINR(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1.5 text-sm">
          <div className="flex justify-between"><dt className="text-graphite">Subtotal</dt><dd className="tabular-nums">{formatINR(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-graphite">Shipping</dt><dd className="tabular-nums">{Number(order.shippingAmount) === 0 ? "No charge configured" : formatINR(order.shippingAmount)}</dd></div>
          <div className="flex justify-between"><dt className="text-graphite">GST</dt><dd className="tabular-nums">{Number(order.taxAmount) === 0 ? "Not configured" : formatINR(order.taxAmount)}</dd></div>
          {Number(order.discountAmount) > 0 ? <div className="flex justify-between text-olive"><dt>Discount</dt><dd className="tabular-nums">−{formatINR(order.discountAmount)}</dd></div> : null}
          <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-medium"><dt>Total</dt><dd className="tabular-nums">{formatINR(order.totalAmount)}</dd></div>
        </dl>

        <div className="mt-6">
          <p className="text-[0.65rem] uppercase tracking-[0.14em] text-graphite/60">Progress</p>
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
          <p className="mt-2 text-xs text-graphite/60">Carrier tracking is AWAITING CONFIGURATION. Internal status is shown above.</p>
        </div>

        {order.isDemo ? <Badge tone="clay" className="mt-4">DEMO order data</Badge> : null}

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={whatsappHref(WHATSAPP_MESSAGES.order(order.orderNumber), settings.whatsapp_number)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center border border-olive/40 bg-olive/10 px-5 text-xs uppercase tracking-[0.14em] text-olive"
          >
            Order support on WhatsApp
          </a>
          {isOwner ? <ButtonLink href={`/account/orders/${order.orderNumber}`} variant="secondary">View in your account</ButtonLink> : null}
          <ButtonLink href="/shop" variant="ghost" className="border border-ink/15">Continue shopping</ButtonLink>
        </div>
        <p className="mt-4 text-xs text-graphite/70">
          Keep this reference: <strong>{order.orderNumber}</strong>. Questions? Call{" "}
          <Link href={`tel:${settings.phone_display.replace(/\s/g, "")}`} className="underline">{settings.phone_display}</Link>. {settings.working_hours}.
        </p>
      </div>
    </div>
  );
}

function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  if (!domain) return "***";
  return `${name.slice(0, 2)}***@${domain}`;
}
