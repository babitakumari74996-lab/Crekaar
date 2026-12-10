import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/** Server-only Razorpay boundary. Secrets never reach the client bundle. */
export function razorpayCredentials() {
  return {
    keyId: process.env.RAZORPAY_KEY_ID ?? "",
    keySecret: process.env.RAZORPAY_KEY_SECRET ?? "",
    publicKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "",
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET ?? "",
  };
}

export function razorpayConfigured() {
  const { keyId, keySecret, publicKeyId } = razorpayCredentials();
  return Boolean(keyId && keySecret && publicKeyId);
}

export async function createRazorpayOrder(input: { amountInPaise: number; receipt: string; notes?: Record<string, string> }) {
  const { keyId, keySecret } = razorpayCredentials();
  if (!keyId || !keySecret) return { ok: false as const, error: "Razorpay credentials are not configured." };
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  try {
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
      body: JSON.stringify({
        amount: input.amountInPaise,
        currency: "INR",
        receipt: input.receipt.slice(0, 40),
        notes: input.notes ?? {},
        payment_capture: 1,
      }),
      cache: "no-store",
    });
    if (!response.ok) {
      return { ok: false as const, error: `Razorpay order creation failed (${response.status}).` };
    }
    const data = (await response.json()) as { id: string; amount: number; currency: string };
    return { ok: true as const, order: data };
  } catch {
    return { ok: false as const, error: "Could not reach Razorpay. Check network configuration." };
  }
}

export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string) {
  const { keySecret } = razorpayCredentials();
  if (!keySecret || !orderId || !paymentId || !signature) return false;
  const expected = createHmac("sha256", keySecret).update(`${orderId}|${paymentId}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function verifyWebhookSignature(rawBody: string, signature: string | null) {
  const { webhookSecret } = razorpayCredentials();
  if (!webhookSecret || !signature) return false;
  const expected = createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
