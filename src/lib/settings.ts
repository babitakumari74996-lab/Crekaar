import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { sql } from "drizzle-orm";

export type Settings = Record<string, string>;

const DEFAULTS: Settings = {
  brand_name: "Crekaar",
  brand_legal: "Crekaar Interiors & Architects",
  brand_tagline: "Architecture, interiors and custom furniture — made in our own workshop.",
  phone_display: "+91 80900 40088",
  whatsapp_number: "91809004088",
  amravati_address: "D16, Old Badnera bypass, MIDC Rd, MIDC, Amravati, Maharashtra 444606",
  pune_presence: "Pune, Maharashtra — main office",
  working_hours: "Monday closed · Tuesday–Sunday, 10:00 AM – 8:00 PM",
  announcement: "Amravati · Pune · Custom furniture made in our own workshop",
  google_rating: "4.7",
  google_review_count: "80",
  projects_completed: "310",
  demo_mode: "true",
  currency: "INR",
  guest_checkout_enabled: "true",
  cod_enabled: "true",
  coupons_enabled: "false",
  shipping_flat_amount: "",
  free_shipping_threshold: "",
  tax_percent: "",
  delivery_estimate_text: "",
  serviceable_pincodes: "",
  maintenance_mode: "false",
  newsletter_provider: "",
  notification_email: "",
  founder_one: "Nikita Jain — Founder · Principal architect",
  founder_two: "Akshay Jadhao — Founder",
};

export const getSettings = unstable_cache(
  async (): Promise<Settings> => {
    try {
      const rows = await db.select().from(siteSettings);
      const map: Settings = { ...DEFAULTS };
      for (const row of rows) map[row.key] = row.value;
      return map;
    } catch {
      return { ...DEFAULTS };
    }
  },
  ["settings"],
  { revalidate: 60, tags: ["settings"] }
);

export async function updateSettings(entries: Record<string, string>) {
  for (const [key, value] of Object.entries(entries)) {
    await db
      .insert(siteSettings)
      .values({ key, value })
      .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: sql`now()` } });
  }
}

export async function isDemoMode() {
  const settings = await getSettings();
  return settings.demo_mode === "true";
}

export function shippingConfig(settings: Settings) {
  const flat = settings.shipping_flat_amount?.trim();
  const threshold = settings.free_shipping_threshold?.trim();
  const tax = settings.tax_percent?.trim();
  return {
    flatAmount: flat ? Number(flat) : null,
    freeThreshold: threshold ? Number(threshold) : null,
    taxPercent: tax ? Number(tax) : null,
    configured: Boolean(flat || threshold),
    taxConfigured: Boolean(tax),
    deliveryEstimate: settings.delivery_estimate_text?.trim() || null,
    serviceablePincodes: (settings.serviceable_pincodes || "")
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean),
  };
}

export function paywallStatus() {
  return {
    razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
    publicKeyConfigured: Boolean(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID),
    webhookConfigured: Boolean(process.env.RAZORPAY_WEBHOOK_SECRET),
  };
}
