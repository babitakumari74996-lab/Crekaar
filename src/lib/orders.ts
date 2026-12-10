import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { getSettings, shippingConfig } from "./settings";
import { type checkoutSchema } from "./validation";
import type { z } from "zod";

export type CheckoutData = z.infer<typeof checkoutSchema>;

export type PlacedOrder = {
  id: number;
  orderNumber: string;
  totalAmount: string;
  paymentMethod: string;
};

export type OrderLineInput = { productId: number; variantId?: number | null; quantity: number };

interface ResolvedLine {
  productId: number;
  variantId: number | null;
  productName: string;
  variantName: string | null;
  imageUrl: string | null;
  sku: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  isDemo: boolean;
}

export async function computeServerCart(lines: OrderLineInput[]) {
  const ids = Array.from(new Set(lines.map((l) => l.productId)));
  if (!ids.length) return { ok: false as const, error: "Your cart is empty." };
  const products = await db.select().from(t.products).where(inArray(t.products.id, ids));
  const variantIds = lines.map((l) => l.variantId).filter((v): v is number => Boolean(v));
  const variants = variantIds.length
    ? await db.select().from(t.productVariants).where(inArray(t.productVariants.id, variantIds))
    : [];

  const resolved: ResolvedLine[] = [];
  for (const line of lines) {
    const product = products.find((p: { id: number; isPublished: boolean; pricingOnRequest: boolean; price: string | null; name: string }) => p.id === line.productId);
    if (!product || !product.isPublished) {
      return { ok: false as const, error: "One of the items in your cart is no longer available. Please remove it and try again." };
    }
    if (product.pricingOnRequest || product.price === null) {
      return { ok: false as const, error: `${product.name} is priced on request and cannot be purchased online.` };
    }
    const variant = line.variantId ? variants.find((v: { id: number; productId: number; isActive: boolean }) => v.id === line.variantId && v.productId === product.id && v.isActive) : null;
    if (line.variantId && !variant) {
      return { ok: false as const, error: `The selected option for ${product.name} is no longer available.` };
    }
    const unitPrice = Number(variant?.price ?? product.price);
    const available = variant ? variant.stockQuantity : product.stockQuantity;
    if (available !== null && available !== undefined && available < line.quantity) {
      return { ok: false as const, error: `Only ${available} of ${product.name} ${available === 1 ? "is" : "are"} available. Please adjust the quantity.` };
    }
    resolved.push({
      productId: product.id,
      variantId: variant?.id ?? null,
      productName: product.name,
      variantName: variant?.name ?? null,
      imageUrl: variant?.imageUrl ?? null,
      sku: variant?.sku ?? product.sku,
      quantity: line.quantity,
      unitPrice,
      lineTotal: unitPrice * line.quantity,
      isDemo: product.isDemo,
    });
  }
  return { ok: true as const, lines: resolved, isDemo: resolved.some((r) => r.isDemo) };
}

export async function validateCoupon(code: string, subtotal: number) {
  const settings = await getSettings();
  if (settings.coupons_enabled !== "true") {
    return { ok: false as const, message: "Coupons are not enabled on this store. AWAITING CONFIGURATION." };
  }
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { ok: false as const, message: "Enter a coupon code." };
  const rows = await db.select().from(t.coupons).where(eq(t.coupons.code, normalized)).limit(1);
  const coupon = rows[0];
  if (!coupon || !coupon.isActive) return { ok: false as const, message: "This coupon code is not valid." };
  if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) return { ok: false as const, message: "This coupon has expired." };
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) return { ok: false as const, message: "This coupon has reached its usage limit." };
  const min = coupon.minOrderValue ? Number(coupon.minOrderValue) : 0;
  if (subtotal < min) return { ok: false as const, message: `This coupon needs an order of at least ₹${min.toLocaleString("en-IN")}.` };
  const discount = coupon.type === "percent" ? Math.round((subtotal * Number(coupon.value)) / 100) : Math.min(Number(coupon.value), subtotal);
  return { ok: true as const, couponId: coupon.id, code: coupon.code, discount, message: `Coupon applied: ₹${discount.toLocaleString("en-IN")} off.` };
}

export async function createOrder(
  data: CheckoutData,
  user: { id: number; email: string } | null,
  options: { paymentStatus: string; status: string; couponId?: number | null; couponCode?: string | null },
) {
  const existing = await db.select().from(t.orders).where(eq(t.orders.idempotencyKey, data.idempotencyKey)).limit(1);
  if (existing[0]) {
    return { ok: true as const, order: { id: existing[0].id, orderNumber: existing[0].orderNumber, totalAmount: existing[0].totalAmount, paymentMethod: data.paymentMethod } };
  }

  const cart = await computeServerCart(data.items);
  if (!cart.ok) return { ok: false as const, error: cart.error };

  const settings = await getSettings();
  const config = shippingConfig(settings);
  if (config.serviceablePincodes.length && !config.serviceablePincodes.includes(data.pincode)) {
    return { ok: false as const, error: `We are not configured to deliver to pincode ${data.pincode} yet. Please contact us on WhatsApp.` };
  }

  const subtotal = cart.lines.reduce((sum, l) => sum + l.lineTotal, 0);
  let discount = 0;
  let couponId = options.couponId ?? null;
  if (!couponId && data.couponCode) {
    const validation = await validateCoupon(data.couponCode, subtotal);
    if (!validation.ok) return { ok: false as const, error: validation.message };
    couponId = validation.couponId;
    discount = validation.discount;
  } else if (couponId) {
    const couponRows = await db.select().from(t.coupons).where(eq(t.coupons.id, couponId)).limit(1);
    const coupon = couponRows[0];
    if (coupon && coupon.isActive) {
      discount = coupon.type === "percent" ? Math.round((subtotal * Number(coupon.value)) / 100) : Math.min(Number(coupon.value), subtotal);
    }
  }
  const shippingAmount = config.flatAmount !== null ? (config.freeThreshold !== null && subtotal - discount >= config.freeThreshold ? 0 : config.flatAmount) : 0;
  const taxAmount = config.taxPercent !== null ? Math.round(((subtotal - discount) * config.taxPercent) / 100) : 0;
  const total = Math.max(0, subtotal - discount + shippingAmount + taxAmount);
  const orderNumber = `CK-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 900 + 100)}`;

  const address = {
    fullName: data.customerName,
    phone: data.phone,
    email: data.email,
    line1: data.line1,
    line2: data.line2 || "",
    landmark: data.landmark || "",
    city: data.city,
    state: data.state,
    pincode: data.pincode,
    type: data.addressType,
  };

  const inserted = await db
    .insert(t.orders)
    .values({
      orderNumber,
      userId: user?.id ?? null,
      customerName: data.customerName,
      email: data.email,
      phone: data.phone,
      status: options.status,
      paymentStatus: options.paymentStatus,
      subtotal: String(subtotal),
      shippingAmount: String(shippingAmount),
      taxAmount: String(taxAmount),
      discountAmount: String(discount),
      totalAmount: String(total),
      currency: settings.currency || "INR",
      shippingAddress: address,
      billingAddress: address,
      notes: data.notes || null,
      deliveryMethod: data.deliveryMethod,
      couponCode: data.couponCode ? data.couponCode.toUpperCase() : null,
      idempotencyKey: data.idempotencyKey,
      isDemo: cart.isDemo,
    })
    .returning();

  const order = inserted[0];
  for (const line of cart.lines) {
    await db.insert(t.orderItems).values({
      orderId: order.id,
      productId: line.productId,
      variantId: line.variantId,
      productName: line.productName,
      variantName: line.variantName,
      imageUrl: line.imageUrl,
      sku: line.sku,
      quantity: line.quantity,
      unitPrice: String(line.unitPrice),
      lineTotal: String(line.lineTotal),
    });
    if (line.variantId) {
      await db
        .update(t.productVariants)
        .set({ stockQuantity: sql`greatest(coalesce(${t.productVariants.stockQuantity}, 0) - ${line.quantity}, 0)` })
        .where(eq(t.productVariants.id, line.variantId));
    } else if (line.productId) {
      await db
        .update(t.products)
        .set({ stockQuantity: sql`greatest(coalesce(${t.products.stockQuantity}, 0) - ${line.quantity}, 0)`, updatedAt: new Date() })
        .where(and(eq(t.products.id, line.productId), eq(t.products.pricingOnRequest, false)));
    }
  }

  if (couponId) {
    await db.update(t.coupons).set({ usedCount: sql`${t.coupons.usedCount} + 1` }).where(eq(t.coupons.id, couponId));
    await db.insert(t.couponRedemptions).values({ couponId, orderId: order.id, userId: user?.id ?? null });
  }

  if (user && data.saveAddress) {
    await db.insert(t.addresses).values({
      userId: user.id,
      fullName: data.customerName,
      phone: data.phone,
      email: data.email,
      line1: data.line1,
      line2: data.line2 || null,
      landmark: data.landmark || null,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      type: data.addressType,
    });
  }

  return {
    ok: true as const,
    order: { id: order.id, orderNumber: order.orderNumber, totalAmount: String(total), paymentMethod: data.paymentMethod } as PlacedOrder,
  };
}

export { ORDER_STATUSES, PAYMENT_STATUSES, ENQUIRY_STATUSES, CONSULTATION_STATUSES } from "./order-status";
