"use server";

import { and, eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import * as t from "@/db/schema";
import {
  ADMIN_ROLES,
  createSession,
  destroySession,
  getSessionUser,
  hashPassword,
  requireAdmin,
  verifyPassword,
  writeAudit,
} from "@/lib/auth";
import { type ActionState } from "@/lib/action-state";
import { rateLimit } from "@/lib/rate-limit";
import { getSettings, updateSettings } from "@/lib/settings";
import { slugify } from "@/lib/utils";
import { razorpayConfigured } from "@/lib/razorpay";
import { RESOURCES } from "@/lib/admin-config";

async function guard() {
  const user = await requireAdmin();
  if (!user) redirect("/admin/login?returnTo=/admin/dashboard");
  return user;
}

function str(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}
function bool(formData: FormData, key: string) {
  return formData.get(key) === "on" || formData.get(key) === "true";
}
function num(formData: FormData, key: string) {
  const raw = str(formData, key);
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export async function adminLoginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = str(formData, "email").toLowerCase();
  const password = str(formData, "password");
  const limit = rateLimit(`admin-login:${email}`, 6, 5 * 60_000);
  if (!limit.allowed) return { ok: false, message: "Too many attempts. Please wait before trying again." };
  if (!email || !password) return { ok: false, message: "Enter your email and password." };

  const rows = await db.select().from(t.users).where(eq(t.users.email, email)).limit(1);
  const user = rows[0];
  if (!user || !verifyPassword(password, user.passwordHash) || !ADMIN_ROLES.includes(user.role)) {
    await writeAudit({ action: "admin_login_failed", entity: "user", details: { email } });
    return { ok: false, message: "These credentials do not have admin access." };
  }
  await createSession(user.id);
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "admin_login", entity: "user", entityId: user.id });
  redirect("/admin/dashboard");
}

export async function adminLogoutAction() {
  const user = await getSessionUser();
  await destroySession();
  if (user) await writeAudit({ actorId: user.id, actorEmail: user.email, action: "admin_logout", entity: "user", entityId: user.id });
  redirect("/admin/login");
}

function revalidateAll() {
  revalidatePath("/", "layout");
}

export async function saveResourceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await guard();
  const resource = str(formData, "resource");
  const config = RESOURCES[resource];
  if (!config) return { ok: false, message: "Unknown resource." };
  const id = num(formData, "id");

  try {
    switch (resource) {
      case "categories": {
        const name = str(formData, "name");
        if (!name) return { ok: false, message: "Name is required." };
        const slug = slugify(str(formData, "slug") || name);
        const payload = {
          name, slug, description: str(formData, "description") || null, imageUrl: str(formData, "imageUrl") || null,
          parentId: num(formData, "parentId"), sortOrder: num(formData, "sortOrder") ?? 0,
          seoTitle: str(formData, "seoTitle") || null, seoDescription: str(formData, "seoDescription") || null,
          isEnabled: bool(formData, "isEnabled"),
        };
        if (id) await db.update(t.categories).set(payload).where(eq(t.categories.id, id));
        else await db.insert(t.categories).values(payload);
        break;
      }
      case "portfolio": {
        const title = str(formData, "title");
        if (!title) return { ok: false, message: "Title is required." };
        const payload = {
          title, slug: slugify(str(formData, "slug") || title), category: str(formData, "category") || "Living Room",
          description: str(formData, "description") || null, coverImageUrl: str(formData, "coverImageUrl") || null,
          walkthroughUrl: str(formData, "walkthroughUrl") || null, sortOrder: num(formData, "sortOrder") ?? 0,
          seoTitle: str(formData, "seoTitle") || null, seoDescription: str(formData, "seoDescription") || null,
          isPublished: bool(formData, "isPublished"),
        };
        if (id) await db.update(t.portfolioProjects).set(payload).where(eq(t.portfolioProjects.id, id));
        else await db.insert(t.portfolioProjects).values({ ...payload, isDemo: false });
        break;
      }
      case "testimonials": {
        const authorName = str(formData, "authorName");
        const quote = str(formData, "quote");
        if (!authorName || !quote) return { ok: false, message: "Author and quote are required." };
        const source = str(formData, "source") || "direct";
        const isVerified = bool(formData, "isVerified");
        if (source === "demo" && isVerified) return { ok: false, message: "A demo testimonial cannot be marked verified." };
        const payload = {
          authorName, source, quote, rating: Math.min(5, Math.max(1, num(formData, "rating") ?? 5)),
          sortOrder: num(formData, "sortOrder") ?? 0, isVerified, isPublished: bool(formData, "isPublished"),
          isDemo: source === "demo",
        };
        if (id) await db.update(t.testimonials).set(payload).where(eq(t.testimonials.id, id));
        else await db.insert(t.testimonials).values(payload);
        break;
      }
      case "coupons": {
        const code = str(formData, "code").toUpperCase();
        const value = num(formData, "value");
        if (!code || value === null || value <= 0) return { ok: false, message: "Code and a positive value are required." };
        const expires = str(formData, "expiresAt");
        const payload = {
          code, type: str(formData, "type") || "percent", value: String(value),
          minOrderValue: num(formData, "minOrderValue") !== null ? String(num(formData, "minOrderValue")) : null,
          maxUses: num(formData, "maxUses"), isActive: bool(formData, "isActive"),
          expiresAt: expires ? new Date(`${expires}T23:59:59`) : null,
        };
        if (id) await db.update(t.coupons).set(payload).where(eq(t.coupons.id, id));
        else await db.insert(t.coupons).values({ ...payload, isDemo: false });
        break;
      }
      case "policies": {
        const slug = slugify(str(formData, "slug"));
        const title = str(formData, "title");
        const content = str(formData, "content");
        if (!slug || !title || !content) return { ok: false, message: "Slug, title and content are required." };
        const payload = { slug, title, content, isTemplate: bool(formData, "isTemplate"), updatedAt: new Date() };
        if (id) await db.update(t.policyPages).set(payload).where(eq(t.policyPages.id, id));
        else await db.insert(t.policyPages).values(payload);
        break;
      }
      default:
        return { ok: false, message: "Unhandled resource." };
    }
    await writeAudit({ actorId: user.id, actorEmail: user.email, action: id ? "updated" : "created", entity: resource, entityId: id });
    revalidateAll();
    return { ok: true, message: `${config.title} ${id ? "updated" : "created"}.` };
  } catch (error) {
    const message = error instanceof Error && /unique/i.test(error.message) ? "That slug or code is already in use." : "Could not save. Check the fields and try again.";
    return { ok: false, message };
  }
}

export async function deleteResourceAction(formData: FormData): Promise<void> {
  const user = await guard();
  const resource = str(formData, "resource");
  const id = num(formData, "id");
  if (!id) return;
  try {
    switch (resource) {
      case "categories": {
        const assigned = await db.select({ id: t.products.id }).from(t.products).where(eq(t.products.categoryId, id)).limit(1);
        if (assigned.length) {
          await writeAudit({ actorId: user.id, actorEmail: user.email, action: "delete_blocked", entity: "category", entityId: id, details: { reason: "products_assigned" } });
          return;
        }
        await db.delete(t.categories).where(eq(t.categories.id, id));
        break;
      }
      case "portfolio":
        await db.delete(t.portfolioProjects).where(eq(t.portfolioProjects.id, id));
        break;
      case "testimonials":
        await db.delete(t.testimonials).where(eq(t.testimonials.id, id));
        break;
      case "coupons":
        await db.delete(t.coupons).where(eq(t.coupons.id, id));
        break;
      case "policies":
        await db.delete(t.policyPages).where(eq(t.policyPages.id, id));
        break;
      default:
        return;
    }
    await writeAudit({ actorId: user.id, actorEmail: user.email, action: "deleted", entity: resource, entityId: id });
    revalidateAll();
  } catch {
    /* referential integrity guard */
  }
}

export async function saveProductAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await guard();
  const id = num(formData, "id");
  const name = str(formData, "name");
  if (!name) return { ok: false, message: "Product name is required." };
  const slug = slugify(str(formData, "slug") || name);
  const pricingOnRequest = bool(formData, "pricingOnRequest");
  const price = num(formData, "price");
  if (!pricingOnRequest && (price === null || price < 0)) return { ok: false, message: "Set a zero-or-positive price, or mark Pricing on request." };
  const imageUrls = str(formData, "images").split("\n").map((s) => s.trim()).filter(Boolean);
  const isPublished = bool(formData, "isPublished");
  if (isPublished && !imageUrls.length) return { ok: false, message: "Add at least one image before publishing." };

  const payload = {
    name,
    slug,
    categoryId: num(formData, "categoryId"),
    roomType: str(formData, "roomType") || null,
    productType: str(formData, "productType") || null,
    shortDescription: str(formData, "shortDescription") || null,
    description: str(formData, "description") || null,
    price: pricingOnRequest ? null : String(price),
    compareAtPrice: num(formData, "compareAtPrice") !== null ? String(num(formData, "compareAtPrice")) : null,
    pricingOnRequest,
    sku: str(formData, "sku") || null,
    stockQuantity: num(formData, "stockQuantity"),
    stockStatus: str(formData, "stockStatus") || "unknown",
    material: str(formData, "material") || null,
    colour: str(formData, "colour") || null,
    finish: str(formData, "finish") || null,
    dimensions: str(formData, "dimensions") || null,
    weight: str(formData, "weight") || null,
    careInstructions: str(formData, "careInstructions") || null,
    deliveryInfo: str(formData, "deliveryInfo") || null,
    warrantyInfo: str(formData, "warrantyInfo") || null,
    isCustomisable: bool(formData, "isCustomisable"),
    isPublished,
    isFeatured: bool(formData, "isFeatured"),
    isBestseller: bool(formData, "isBestseller"),
    seoTitle: str(formData, "seoTitle") || null,
    seoDescription: str(formData, "seoDescription") || null,
    model3dUrl: str(formData, "model3dUrl") || null,
    model3dPosterUrl: str(formData, "model3dPosterUrl") || null,
    model3dMobileUrl: str(formData, "model3dMobileUrl") || null,
    model3dFormat: str(formData, "model3dFormat") || null,
    model3dPolyCount: num(formData, "model3dPolyCount"),
    is3dEnabled: bool(formData, "is3dEnabled"),
    updatedAt: new Date(),
  };

  try {
    let productId = id;
    if (id) {
      await db.update(t.products).set(payload).where(eq(t.products.id, id));
    } else {
      const inserted = await db.insert(t.products).values({ ...payload, isDemo: false }).returning();
      productId = inserted[0].id;
    }
    if (productId) {
      await db.delete(t.productImages).where(eq(t.productImages.productId, productId));
      for (let i = 0; i < imageUrls.length; i++) {
        await db.insert(t.productImages).values({ productId, url: imageUrls[i], alt: `${name} image ${i + 1}`, sortOrder: i, isPrimary: i === 0 });
      }
    }
    await writeAudit({ actorId: user.id, actorEmail: user.email, action: id ? "updated" : "created", entity: "product", entityId: productId, details: { name, slug } });
    revalidateAll();
    return { ok: true, message: `Product ${id ? "updated" : "created"}.`, redirectTo: "/admin/products" };
  } catch (error) {
    const message = error instanceof Error && /unique/i.test(error.message) ? "That slug or SKU already exists." : "Could not save the product.";
    return { ok: false, message };
  }
}

export async function productRowAction(formData: FormData): Promise<void> {
  const user = await guard();
  const action = str(formData, "action");
  const id = num(formData, "id");
  if (!id) return;
  if (action === "delete") {
    await db.delete(t.products).where(eq(t.products.id, id));
    await writeAudit({ actorId: user.id, actorEmail: user.email, action: "deleted", entity: "product", entityId: id });
  } else if (action === "toggle") {
    await db.update(t.products).set({ isPublished: sql`not ${t.products.isPublished}`, updatedAt: new Date() }).where(eq(t.products.id, id));
    await writeAudit({ actorId: user.id, actorEmail: user.email, action: "toggled_publish", entity: "product", entityId: id });
  } else if (action === "duplicate") {
    const rows = await db.select().from(t.products).where(eq(t.products.id, id)).limit(1);
    const source = rows[0];
    if (source) {
      const { id: _omit, createdAt: _created, updatedAt: _updated, ...rest } = source;
      void _omit; void _created; void _updated;
      const inserted = await db.insert(t.products).values({ ...rest, name: `${source.name} (copy)`, slug: `${source.slug}-copy-${Date.now().toString(36)}`, sku: source.sku ? `${source.sku}-C` : null, isPublished: false, isDemo: true }).returning();
      const images = await db.select().from(t.productImages).where(eq(t.productImages.productId, id));
      for (const image of images) {
        await db.insert(t.productImages).values({ productId: inserted[0].id, url: image.url, alt: image.alt, sortOrder: image.sortOrder, isPrimary: image.isPrimary });
      }
      await writeAudit({ actorId: user.id, actorEmail: user.email, action: "duplicated", entity: "product", entityId: inserted[0].id });
    }
  }
  revalidateAll();
}

export async function saveThreeAssetAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await guard();
  const productId = num(formData, "productId");
  if (!productId) return { ok: false, message: "Select a product." };
  const fileUrl = str(formData, "model3dUrl");
  if (fileUrl && !/^https?:\/\//.test(fileUrl) && !fileUrl.startsWith("/api/media/")) {
    return { ok: false, message: "Use an https URL or an uploaded media URL for the model." };
  }
  await db
    .update(t.products)
    .set({
      model3dUrl: fileUrl || null,
      model3dPosterUrl: str(formData, "model3dPosterUrl") || null,
      model3dMobileUrl: str(formData, "model3dMobileUrl") || null,
      model3dFormat: str(formData, "model3dFormat") || null,
      model3dPolyCount: num(formData, "model3dPolyCount"),
      is3dEnabled: bool(formData, "is3dEnabled"),
      updatedAt: new Date(),
    })
    .where(eq(t.products.id, productId));
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "updated", entity: "product_3d", entityId: productId });
  revalidateAll();
  return { ok: true, message: "3D asset metadata saved." };
}

export async function updateOrderAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await guard();
  const id = num(formData, "orderId");
  if (!id) return { ok: false, message: "Missing order." };
  const status = str(formData, "status");
  const paymentStatus = str(formData, "paymentStatus");
  const internalNotes = str(formData, "internalNotes");
  const trackingInfo = str(formData, "trackingInfo");
  await db
    .update(t.orders)
    .set({
      status: status || undefined,
      paymentStatus: paymentStatus || undefined,
      internalNotes: internalNotes || null,
      trackingInfo: trackingInfo || null,
      updatedAt: new Date(),
    })
    .where(eq(t.orders.id, id));
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "updated", entity: "order", entityId: id, details: { status, paymentStatus } });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  return { ok: true, message: "Order updated." };
}

export async function refundOrderAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await guard();
  const id = num(formData, "orderId");
  if (!id) return { ok: false, message: "Missing order." };
  if (!razorpayConfigured()) {
    return { ok: false, message: "Refunds are AWAITING CONFIGURATION — Razorpay credentials are not set on this deployment. Refund manually in the Razorpay dashboard." };
  }
  await db.update(t.orders).set({ paymentStatus: "refunded", status: "cancelled", updatedAt: new Date() }).where(eq(t.orders.id, id));
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "refund_marked", entity: "order", entityId: id });
  return { ok: true, message: "Order marked refunded locally. Complete the actual refund in the Razorpay dashboard." };
}

export async function updateEnquiryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await guard();
  const id = num(formData, "id");
  const status = str(formData, "status");
  if (!id || !status) return { ok: false, message: "Missing enquiry or status." };
  const table = str(formData, "type") === "consultation" ? t.consultationRequests : t.customEnquiries;
  await db.update(table).set({ status, notes: str(formData, "notes") || null }).where(eq(table.id, id));
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "status_updated", entity: table === t.consultationRequests ? "consultation" : "custom_enquiry", entityId: id, details: { status } });
  revalidatePath(str(formData, "type") === "consultation" ? "/admin/consultations" : "/admin/enquiries");
  return { ok: true, message: "Status updated." };
}

export async function saveSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await guard();
  const entries: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$")) entries[key] = value.trim();
  }
  delete entries.$ACTION_ID;
  // Checkboxes absent from FormData are reset explicitly by the client hidden inputs.
  try {
    await updateSettings(entries);
    await writeAudit({ actorId: user.id, actorEmail: user.email, action: "updated", entity: "settings", details: { keys: Object.keys(entries) } });
    revalidateAll();
    return { ok: true, message: "Settings saved." };
  } catch {
    return { ok: false, message: "Could not save settings." };
  }
}

export async function purgeDemoDataAction(_prev: ActionState): Promise<ActionState> {
  const user = await guard();
  if (user.role !== "admin") return { ok: false, message: "Only an admin can purge demo data." };
  try {
    await db.delete(t.productImages).where(sql`product_id in (select id from products where is_demo = true)`);
    await db.delete(t.productVariants).where(sql`product_id in (select id from products where is_demo = true)`);
    await db.delete(t.product3dMaterials).where(sql`product_id in (select id from products where is_demo = true)`);
    await db.delete(t.product3dAssets).where(eq(t.product3dAssets.isDemo, true));
    await db.delete(t.products).where(eq(t.products.isDemo, true));
    await db.delete(t.portfolioProjects).where(eq(t.portfolioProjects.isDemo, true));
    await db.delete(t.testimonials).where(eq(t.testimonials.isDemo, true));
    await db.delete(t.roomScenes).where(eq(t.roomScenes.isDemo, true));
    await db.delete(t.collections).where(eq(t.collections.isDemo, true));
    await db.delete(t.coupons).where(eq(t.coupons.isDemo, true));
    await writeAudit({ actorId: user.id, actorEmail: user.email, action: "purged_demo_data", entity: "system" });
    revalidateAll();
    return { ok: true, message: "All demo products, collections, portfolio entries, testimonials, room scenes and coupons have been purged." };
  } catch {
    return { ok: false, message: "Purge failed. Remove dependent records and try again." };
  }
}

export async function uploadMediaAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await guard();
  const file = formData.get("file");
  if (!(file instanceof File) || !file.size) return { ok: false, message: "Choose a file to upload." };
  const isModel = /\.(glb|gltf)$/i.test(file.name) || file.type.includes("gltf");
  const allowed = isModel ? ["model/gltf-binary", "model/gltf+json", "application/octet-stream"] : ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type) && !isModel) return { ok: false, message: "Only JPG, PNG, WebP, GLB or GLTF files are accepted." };
  const max = isModel ? 15 * 1024 * 1024 : 5 * 1024 * 1024;
  if (file.size > max) return { ok: false, message: `File is too large. Maximum ${isModel ? "15" : "5"} MB.` };
  const buffer = Buffer.from(await file.arrayBuffer());
  const inserted = await db
    .insert(t.mediaAssets)
    .values({
      url: "",
      filename: file.name.slice(0, 160),
      mimeType: isModel ? "model/gltf-binary" : file.type,
      size: file.size,
      alt: str(formData, "alt") || file.name,
      isDemo: false,
    })
    .returning();
  const url = `/api/media/${inserted[0].id}`;
  await db.update(t.mediaAssets).set({ url }).where(eq(t.mediaAssets.id, inserted[0].id));
  // Store bytes in a dedicated table row keyed by asset id for public delivery.
  await db.execute(sql`insert into media_files (asset_id, data) values (${inserted[0].id}, ${buffer.toString("base64")})`);
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "uploaded", entity: "media", entityId: inserted[0].id, details: { filename: file.name } });
  revalidatePath("/admin/media");
  return { ok: true, message: `Uploaded. Public URL: ${url}`, reference: url };
}

export async function deleteMediaAction(formData: FormData): Promise<void> {
  const user = await guard();
  const id = num(formData, "id");
  if (!id) return;
  await db.execute(sql`delete from media_files where asset_id = ${id}`);
  await db.delete(t.mediaAssets).where(eq(t.mediaAssets.id, id));
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "deleted", entity: "media", entityId: id });
  revalidatePath("/admin/media");
}

export async function createStaffAccountAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await guard();
  if (user.role !== "admin") return { ok: false, message: "Only an admin can manage roles." };
  const email = str(formData, "email").toLowerCase();
  const name = str(formData, "name");
  const role = str(formData, "role") || "staff";
  const password = str(formData, "password");
  if (!email || !name || password.length < 8) return { ok: false, message: "Name, email and a password of at least 8 characters are required." };
  if (!["admin", "manager", "staff"].includes(role)) return { ok: false, message: "Invalid role." };
  try {
    await db.insert(t.users).values({ email, name, role, passwordHash: hashPassword(password) });
    await writeAudit({ actorId: user.id, actorEmail: user.email, action: "created", entity: "user_role", details: { email, role } });
    revalidatePath("/admin/customers");
    return { ok: true, message: `${role} account created for ${email}.` };
  } catch {
    return { ok: false, message: "That email already has an account." };
  }
}

export async function toggleCustomerRoleAction(formData: FormData): Promise<void> {
  const user = await guard();
  if (user.role !== "admin") return;
  const id = num(formData, "id");
  const role = str(formData, "role");
  if (!id || !["customer", "staff", "manager", "admin"].includes(role)) return;
  await db.update(t.users).set({ role, updatedAt: new Date() }).where(and(eq(t.users.id, id), sql`${t.users.id} <> ${user.id}`));
  await writeAudit({ actorId: user.id, actorEmail: user.email, action: "role_changed", entity: "user", entityId: id, details: { role } });
  revalidatePath("/admin/customers");
}

export async function saveShippingSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const result = await saveSettingsAction(_prev, formData);
  revalidatePath("/admin/shipping");
  return result;
}

export async function getDemoModeForAdmin() {
  const settings = await getSettings();
  return settings.demo_mode === "true";
}
