"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { getSessionUser, writeAudit } from "@/lib/auth";
import { fieldErrors, type ActionState } from "@/lib/action-state";
import { createOrder } from "@/lib/orders";
import { createRazorpayOrder, razorpayConfigured } from "@/lib/razorpay";
import { getSettings } from "@/lib/settings";
import { checkoutSchema } from "@/lib/validation";

export async function placeOrderAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let items: unknown = [];
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { ok: false, message: "Your cart could not be read. Please reload and try again." };
  }

  const raw = {
    items,
    customerName: formData.get("customerName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    line1: formData.get("line1"),
    line2: formData.get("line2"),
    landmark: formData.get("landmark"),
    city: formData.get("city"),
    state: formData.get("state"),
    pincode: formData.get("pincode"),
    addressType: formData.get("addressType") || "home",
    saveAddress: formData.get("saveAddress") === "on",
    notes: formData.get("notes"),
    deliveryMethod: formData.get("deliveryMethod") || "standard",
    paymentMethod: formData.get("paymentMethod"),
    couponCode: formData.get("couponCode"),
    terms: formData.get("terms") === "on" ? true : false,
    idempotencyKey: formData.get("idempotencyKey"),
    coupon: null,
  };

  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields before placing the order.", errors: fieldErrors(parsed.error.issues) };
  }
  const data = parsed.data;

  const [settings, user] = await Promise.all([getSettings(), getSessionUser()]);
  if (!user && settings.guest_checkout_enabled !== "true") {
    return { ok: false, message: "Please sign in to continue to checkout." };
  }

  if (data.paymentMethod === "cod" && settings.cod_enabled !== "true") {
    return { ok: false, message: "Cash on Delivery / Enquiry is not enabled. Please contact us on WhatsApp to place this order." };
  }

  const isRazorpay = data.paymentMethod === "razorpay";
  if (isRazorpay && !razorpayConfigured()) {
    return {
      ok: false,
      message:
        "Online payment is AWAITING CONFIGURATION. Razorpay keys are not configured on this deployment. Choose Cash on Delivery / Enquiry, or contact us on WhatsApp and we will assist.",
      errors: { payment: "Razorpay credentials missing on the server" },
    };
  }

  const result = await createOrder(data, user, {
    paymentStatus: isRazorpay ? "awaiting_payment" : "cod",
    status: "placed",
    couponId: null,
    couponCode: null,
  });
  if (!result.ok) {
    return { ok: false, message: result.error, errors: { form: result.error } };
  }

  const orderRows = await db.select().from(t.orders).where(eq(t.orders.id, result.order.id)).limit(1);
  const order = orderRows[0];

  if (!isRazorpay || !order) {
    await writeAudit({ actorId: user?.id, actorEmail: user?.email, action: "created", entity: "order", entityId: result.order.id, details: { paymentMethod: "cod" } });
    return {
      ok: true,
      message: "Order placed with Cash on Delivery / Enquiry. Our team will contact you to confirm the order details.",
      redirectTo: `/checkout/success/${order?.orderNumber ?? result.order.orderNumber}`,
      reference: order?.orderNumber ?? result.order.orderNumber,
    };
  }

  const amountInPaise = Math.round(Number(order.totalAmount) * 100);
  const rzp = await createRazorpayOrder({
    amountInPaise,
    receipt: order.orderNumber,
    notes: { orderNumber: order.orderNumber, customer: order.customerName },
  });

  if (!rzp.ok) {
    return {
      ok: false,
      message: `${rzp.error} No payment was taken. You can retry or contact us on WhatsApp.`,
      errors: { payment: rzp.error },
    };
  }

  await db.insert(t.payments).values({
    orderId: order.id,
    provider: "razorpay",
    providerOrderId: rzp.order.id,
    amount: String(order.totalAmount),
    currency: "INR",
    status: "created",
  });

  return {
    ok: true,
    message: "Opening secure Razorpay checkout…",
    payment: {
      razorpayOrderId: rzp.order.id,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "",
      amount: amountInPaise,
      currency: "INR",
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      email: order.email,
      phone: order.phone,
    },
  };
}

export async function validateCouponAction(code: string, subtotal: number): Promise<ActionState> {
  const { validateCoupon } = await import("@/lib/orders");
  const result = await validateCoupon(code, subtotal);
  if (!result.ok) return { ok: false, message: result.message };
  return { ok: true, message: result.message, reference: `${result.couponId}:${result.discount}` };
}
