"use server";

import { and, desc, eq, gte } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { getSessionUser, writeAudit } from "@/lib/auth";
import { fieldErrors, type ActionState } from "@/lib/action-state";
import { getSettings } from "@/lib/settings";
import { consultationSchema, contactSchema, customEnquirySchema, newsletterSchema, reviewSchema } from "@/lib/validation";
import { makeReference } from "@/lib/utils";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function subscribeNewsletter(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = newsletterSchema.safeParse({
    email: formData.get("email"),
    source: (formData.get("source") as string) || "footer",
  });
  if (!parsed.success) return { ok: false, message: "Please enter a valid email address.", errors: fieldErrors(parsed.error.issues) };
  try {
    await db.insert(t.newsletterSubscribers).values(parsed.data).onConflictDoNothing();
    const settings = await getSettings();
    const delivery = settings.newsletter_provider
      ? "You are on the list."
      : "You are on the list. Email delivery is AWAITING CONFIGURATION — your address is stored securely until a provider is connected.";
    return { ok: true, message: delivery };
  } catch {
    return { ok: false, message: "We could not save your subscription. Please try again." };
  }
}

export async function submitContactMessage(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = {
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    city: formData.get("city"),
    enquiryType: formData.get("enquiryType"),
    message: formData.get("message"),
    consent: formData.get("consent") === "on" ? true : false,
  };
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: "Please check the highlighted fields.", errors: fieldErrors(parsed.error.issues) };
  try {
    await db.insert(t.contactMessages).values({
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      city: parsed.data.city || null,
      enquiryType: parsed.data.enquiryType,
      message: parsed.data.message,
    });
    await writeAudit({ action: "created", entity: "contact_message", details: { email: parsed.data.email } });
    const settings = await getSettings();
    const notification = settings.notification_email
      ? "Our team has been notified."
      : "Our team can see this in the admin inbox. Email notification is AWAITING CONFIGURATION.";
    return { ok: true, message: `Thank you — your message has been received. ${notification}` };
  } catch {
    return { ok: false, message: "We could not save your message. Please try again or WhatsApp us." };
  }
}

export async function submitCustomEnquiry(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = {
    furnitureType: formData.get("furnitureType"),
    roomType: formData.get("roomType"),
    width: formData.get("width"),
    height: formData.get("height"),
    depth: formData.get("depth"),
    unit: formData.get("unit") || "mm",
    materialPreference: formData.get("materialPreference"),
    finishPreference: formData.get("finishPreference"),
    colourPreference: formData.get("colourPreference"),
    city: formData.get("city"),
    budgetRange: formData.get("budgetRange"),
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    description: formData.get("description"),
    preferredContactMethod: formData.get("preferredContactMethod") || "whatsapp",
    consent: formData.get("consent") === "on" ? true : false,
    idempotencyKey: formData.get("idempotencyKey"),
    productContext: formData.get("productContext"),
  };
  const parsed = customEnquirySchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: "Please check the highlighted fields.", errors: fieldErrors(parsed.error.issues) };
  const data = parsed.data;

  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > 6) return { ok: false, message: "Please upload a maximum of 6 reference images." };
  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return { ok: false, message: `${file.name}: only JPG, PNG or WebP images are accepted.` };
    if (file.size > MAX_IMAGE_BYTES) return { ok: false, message: `${file.name} is larger than 5 MB. Please compress it and try again.` };
  }

  const user = await getSessionUser();
  try {
    const recent = await db
      .select()
      .from(t.customEnquiries)
      .where(and(eq(t.customEnquiries.phone, data.phone), gte(t.customEnquiries.createdAt, new Date(Date.now() - 2 * 60 * 1000))))
      .orderBy(desc(t.customEnquiries.createdAt))
      .limit(1);
    if (recent[0] && recent[0].description === data.description) {
      return { ok: true, reference: recent[0].referenceNumber, message: "This enquiry was already received — we have your reference below." };
    }

    const referenceNumber = makeReference("CE");
    const inserted = await db
      .insert(t.customEnquiries)
      .values({
        referenceNumber,
        userId: user?.id ?? null,
        furnitureType: data.furnitureType,
        roomType: data.roomType,
        dimensions: { width: data.width || null, height: data.height || null, depth: data.depth || null, unit: data.unit },
        materialPreference: data.materialPreference || null,
        finishPreference: data.finishPreference || null,
        colourPreference: data.colourPreference || null,
        city: data.city,
        budgetRange: data.budgetRange || "Guidance needed",
        name: data.name,
        phone: data.phone,
        email: data.email,
        description: data.productContext ? `${data.description}\n\nProduct context: ${data.productContext}` : data.description,
        preferredContactMethod: data.preferredContactMethod,
      })
      .returning();

    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      await db.insert(t.customEnquiryImages).values({
        enquiryId: inserted[0].id,
        filename: file.name.slice(0, 120),
        mimeType: file.type,
        size: file.size,
        data: buffer.toString("base64"),
      });
    }

    await writeAudit({ actorId: user?.id, actorEmail: user?.email, action: "created", entity: "custom_enquiry", entityId: inserted[0].id });
    return {
      ok: true,
      reference: referenceNumber,
      message: "Your custom enquiry has been received. Our team will contact you to discuss measurements and materials. No price or delivery date is confirmed yet.",
    };
  } catch {
    return { ok: false, message: "We could not save your enquiry. Your details are still in the form — please retry." };
  }
}

export async function submitConsultation(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = {
    serviceType: formData.get("serviceType"),
    projectType: formData.get("projectType"),
    city: formData.get("city"),
    preferredDate: formData.get("preferredDate"),
    preferredTimeSlot: formData.get("preferredTimeSlot"),
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    requirements: formData.get("requirements"),
    budgetRange: formData.get("budgetRange"),
    consent: formData.get("consent") === "on" ? true : false,
  };
  const parsed = consultationSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: "Please check the highlighted fields.", errors: fieldErrors(parsed.error.issues) };
  const user = await getSessionUser();
  try {
    const referenceNumber = makeReference("CR");
    await db.insert(t.consultationRequests).values({
      referenceNumber,
      userId: user?.id ?? null,
      serviceType: parsed.data.serviceType,
      projectType: parsed.data.projectType,
      city: parsed.data.city,
      preferredDate: parsed.data.preferredDate,
      preferredTimeSlot: parsed.data.preferredTimeSlot,
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      requirements: parsed.data.requirements || null,
      budgetRange: parsed.data.budgetRange || null,
    });
    await writeAudit({ actorId: user?.id, actorEmail: user?.email, action: "created", entity: "consultation" });
    return {
      ok: true,
      reference: referenceNumber,
      message: "Your consultation request has been received. Our team will contact you to confirm availability — this is a request, not a confirmed booking.",
    };
  } catch {
    return { ok: false, message: "We could not save your consultation request. Please try again." };
  }
}

export async function submitReview(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, message: "Please sign in to write a review." };
  const productId = Number(formData.get("productId"));
  const parsed = reviewSchema.safeParse({
    rating: Number(formData.get("rating")),
    title: formData.get("title"),
    body: formData.get("body"),
  });
  if (!parsed.success) return { ok: false, message: "Please check your review.", errors: fieldErrors(parsed.error.issues) };

  const purchased = await db
    .select({ id: t.orderItems.id })
    .from(t.orderItems)
    .innerJoin(t.orders, eq(t.orders.id, t.orderItems.orderId))
    .where(and(eq(t.orders.userId, user.id), eq(t.orderItems.productId, productId)))
    .limit(1);
  if (!purchased.length) {
    return { ok: false, message: "Reviews are limited to verified purchases. Order this piece from your account to review it." };
  }
  await db.insert(t.reviews).values({
    productId,
    userId: user.id,
    authorName: user.name,
    rating: parsed.data.rating,
    title: parsed.data.title || null,
    body: parsed.data.body,
    isVerifiedPurchase: true,
    isPublished: false,
    isDemo: false,
  });
  return { ok: true, message: "Thank you — your review is awaiting moderation." };
}

export async function saveRoomDesign(payload: string, name: string, roomType: string, sceneId: number | null): Promise<ActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, message: "Sign in to save a room configuration to your account." };
  try {
    const parsed = JSON.parse(payload) as unknown;
    await db.insert(t.savedRoomDesigns).values({
      userId: user.id,
      name: name.slice(0, 100) || "Untitled room",
      roomType,
      sceneId,
      payload: parsed as Record<string, unknown>,
    });
    return { ok: true, message: "Room configuration saved to your account." };
  } catch {
    return { ok: false, message: "We could not save this configuration. Please try again." };
  }
}

export async function deleteEnquiryImage(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  if (!user || !["admin", "manager"].includes(user.role)) return;
  const id = Number(formData.get("imageId"));
  if (Number.isFinite(id)) await db.delete(t.customEnquiryImages).where(eq(t.customEnquiryImages.id, id));
}
