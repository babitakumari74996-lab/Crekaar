"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import * as t from "@/db/schema";
import {
  createSession,
  destroySession,
  getSessionUser,
  hashPassword,
  safeReturnPath,
  verifyPassword,
  writeAudit,
} from "@/lib/auth";
import { fieldErrors, type ActionState } from "@/lib/action-state";
import { rateLimit } from "@/lib/rate-limit";
import { addressSchema, loginSchema, profileSchema, registerSchema } from "@/lib/validation";

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    returnTo: formData.get("returnTo") ?? undefined,
  });
  if (!parsed.success) return { ok: false, message: "Enter a valid email and password.", errors: fieldErrors(parsed.error.issues) };
  const limit = rateLimit(`login:${parsed.data.email}`, 8, 5 * 60_000);
  if (!limit.allowed) return { ok: false, message: "Too many attempts. Please wait a few minutes before trying again." };

  const rows = await db.select().from(t.users).where(eq(t.users.email, parsed.data.email)).limit(1);
  const user = rows[0];
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    await writeAudit({ action: "login_failed", entity: "user", details: { email: parsed.data.email } });
    return { ok: false, message: "Those credentials do not match our records." };
  }
  await createSession(user.id);
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "login", entity: "user", entityId: user.id });
  redirect(safeReturnPath(parsed.data.returnTo, user.role === "customer" ? "/account" : "/admin/dashboard"));
}

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    consent: formData.get("consent") === "on" ? true : false,
  });
  if (!parsed.success) return { ok: false, message: "Please check the highlighted fields.", errors: fieldErrors(parsed.error.issues) };

  const limit = rateLimit(`register:${parsed.data.email}`, 5, 10 * 60_000);
  if (!limit.allowed) return { ok: false, message: "Too many attempts. Please wait before registering again." };

  const existing = await db.select({ id: t.users.id }).from(t.users).where(eq(t.users.email, parsed.data.email)).limit(1);
  if (existing.length) {
    return { ok: false, message: "An account already exists with this email. Please sign in instead.", errors: { email: "Email already registered" } };
  }
  const inserted = await db
    .insert(t.users)
    .values({
      email: parsed.data.email,
      passwordHash: hashPassword(parsed.data.password),
      name: parsed.data.name,
      phone: parsed.data.phone,
      role: "customer",
    })
    .returning();
  await createSession(inserted[0].id);
  await writeAudit({ actorId: inserted[0].id, actorEmail: inserted[0].email, action: "registered", entity: "user", entityId: inserted[0].id });
  redirect("/account");
}

export async function logoutAction() {
  const user = await getSessionUser();
  await destroySession();
  if (user) await writeAudit({ actorId: user.id, actorEmail: user.email, action: "logout", entity: "user", entityId: user.id });
  redirect("/");
}

export async function requestPasswordResetAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "Enter the email on your account." };
  return {
    ok: true,
    message:
      "Password reset email delivery is AWAITING CONFIGURATION (no email provider connected). Contact Crekaar on WhatsApp at +91 80900 40088 and our team will help you regain access.",
    reference: email,
  };
}

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, message: "Please sign in again." };
  const parsed = profileSchema.safeParse({ name: formData.get("name"), phone: formData.get("phone") });
  if (!parsed.success) return { ok: false, message: "Please check the highlighted fields.", errors: fieldErrors(parsed.error.issues) };
  await db.update(t.users).set({ name: parsed.data.name, phone: parsed.data.phone || null, updatedAt: new Date() }).where(eq(t.users.id, user.id));
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "updated", entity: "profile", entityId: user.id });
  revalidatePath("/account/profile");
  return { ok: true, message: "Profile updated." };
}

export async function saveAddressAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, message: "Please sign in again." };
  const parsed = addressSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    line1: formData.get("line1"),
    line2: formData.get("line2"),
    landmark: formData.get("landmark"),
    city: formData.get("city"),
    state: formData.get("state"),
    pincode: formData.get("pincode"),
    type: formData.get("type") ?? "home",
    isDefault: formData.get("isDefault") === "on",
  });
  if (!parsed.success) return { ok: false, message: "Please check the address fields.", errors: fieldErrors(parsed.error.issues) };
  const id = Number(formData.get("id") ?? 0);
  const payload = {
    userId: user.id,
    fullName: parsed.data.fullName,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    line1: parsed.data.line1,
    line2: parsed.data.line2 || null,
    landmark: parsed.data.landmark || null,
    city: parsed.data.city,
    state: parsed.data.state,
    pincode: parsed.data.pincode,
    type: parsed.data.type,
    isDefault: Boolean(parsed.data.isDefault),
  };
  if (parsed.data.isDefault) {
    await db.update(t.addresses).set({ isDefault: false }).where(eq(t.addresses.userId, user.id));
  }
  if (id) {
    await db.update(t.addresses).set(payload).where(and(eq(t.addresses.id, id), eq(t.addresses.userId, user.id)));
  } else {
    await db.insert(t.addresses).values(payload);
  }
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: id ? "updated" : "created", entity: "address", entityId: id || null });
  revalidatePath("/account/addresses");
  return { ok: true, message: id ? "Address updated." : "Address saved." };
}

export async function deleteAddressAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  if (!user) return;
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await db.delete(t.addresses).where(and(eq(t.addresses.id, id), eq(t.addresses.userId, user.id)));
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "deleted", entity: "address", entityId: id });
  revalidatePath("/account/addresses");
}

export async function setDefaultAddressAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  if (!user) return;
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await db.update(t.addresses).set({ isDefault: false }).where(eq(t.addresses.userId, user.id));
  await db.update(t.addresses).set({ isDefault: true }).where(and(eq(t.addresses.id, id), eq(t.addresses.userId, user.id)));
  revalidatePath("/account/addresses");
}

export async function requestAccountDeletionAction(_prev: ActionState): Promise<ActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, message: "Please sign in again." };
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "deletion_requested", entity: "user", entityId: user.id });
  return {
    ok: true,
    message:
      "Your deletion request has been logged for the Crekaar team. Account deletion is completed manually while email delivery is AWAITING CONFIGURATION. Nothing has been deleted yet.",
  };
}

export async function updateCartNoteAction(note: string) {
  return note.slice(0, 500);
}
