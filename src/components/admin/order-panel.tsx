"use client";

import { useActionState } from "react";
import { refundOrderAction, updateOrderAction } from "@/app/actions/admin";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/order-status";

export function OrderPanel({
  orderId,
  status,
  paymentStatus,
  internalNotes,
  trackingInfo,
  razorpayConfigured,
}: {
  orderId: number;
  status: string;
  paymentStatus: string;
  internalNotes: string | null;
  trackingInfo: string | null;
  razorpayConfigured: boolean;
}) {
  const [state, action, pending] = useActionState(updateOrderAction, null);
  const [refundState, refundAction, refundPending] = useActionState(refundOrderAction, null);
  return (
    <div className="space-y-5">
      <form action={action} className="space-y-4 border border-ink/10 bg-paper p-4">
        <input type="hidden" name="orderId" value={orderId} />
        <h3 className="font-display text-lg">Update order</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Order status" htmlFor="order-status">
            <Select id="order-status" name="status" defaultValue={status}>
              {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </Field>
          <Field label="Payment status" htmlFor="payment-status">
            <Select id="payment-status" name="paymentStatus" defaultValue={paymentStatus}>
              {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </Field>
          <Field label="Tracking info" htmlFor="tracking" className="sm:col-span-2" hint="Carrier integration is AWAITING CONFIGURATION; paste reference numbers manually">
            <Input id="tracking" name="trackingInfo" defaultValue={trackingInfo ?? ""} />
          </Field>
          <Field label="Internal notes" htmlFor="internal" className="sm:col-span-2">
            <Textarea id="internal" name="internalNotes" rows={3} defaultValue={internalNotes ?? ""} />
          </Field>
        </div>
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save order"}</Button>
        {state ? <p role={state.ok ? "status" : "alert"} className={state.ok ? "text-sm text-olive" : "text-sm text-clay"}>{state.message}</p> : null}
      </form>

      <form action={refundAction} className="space-y-2 border border-clay/25 bg-clay/5 p-4">
        <input type="hidden" name="orderId" value={orderId} />
        <p className="text-sm font-medium">Refund</p>
        <p className="text-xs text-graphite">
          {razorpayConfigured
            ? "Marks the order refunded locally. Complete the actual refund in the Razorpay dashboard — this platform does not move money automatically."
            : "Refunds are AWAITING CONFIGURATION — Razorpay credentials are not set on this deployment."}
        </p>
        <Button type="submit" variant="danger" size="sm" disabled={refundPending}>{refundPending ? "Working…" : "Mark refunded"}</Button>
        {refundState ? <p role={refundState.ok ? "status" : "alert"} className={refundState.ok ? "text-xs text-olive" : "text-xs text-clay"}>{refundState.message}</p> : null}
      </form>
    </div>
  );
}
