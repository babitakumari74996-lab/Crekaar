import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * Crekaar commerce + content schema (PostgreSQL / Drizzle ORM).
 * Supabase-specific constructs (RLS, storage buckets) are mapped to
 * server-enforced guards in src/lib/auth.ts + src/app/api/uploads/[id]/route.ts.
 * See README.md -> "Architecture deviations".
 */

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull(),
    phone: text("phone"),
    role: text("role").notNull().default("customer"), // customer | staff | manager | admin
    emailVerified: boolean("email_verified").notNull().default(false),
    isDemo: boolean("is_demo").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("users_email_unique").on(t.email)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(), // sha256 of the cookie token
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const addresses = pgTable("addresses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  fullName: text("full_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  line1: text("line1").notNull(),
  line2: text("line2"),
  landmark: text("landmark"),
  city: text("city").notNull(),
  state: text("state").notNull(),
  pincode: text("pincode").notNull(),
  type: text("type").notNull().default("home"),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const categories = pgTable(
  "categories",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description"),
    imageUrl: text("image_url"),
    parentId: integer("parent_id"),
    sortOrder: integer("sort_order").notNull().default(0),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    isEnabled: boolean("is_enabled").notNull().default(true),
    isDemo: boolean("is_demo").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("categories_slug_unique").on(t.slug)],
);

export const collections = pgTable(
  "collections",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    tagline: text("tagline"),
    description: text("description"),
    imageUrl: text("image_url"),
    isFeatured: boolean("is_featured").notNull().default(false),
    isPublished: boolean("is_published").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    isDemo: boolean("is_demo").notNull().default(false),
  },
  (t) => [uniqueIndex("collections_slug_unique").on(t.slug)],
);

export const collectionProducts = pgTable("collection_products", {
  id: serial("id").primaryKey(),
  collectionId: integer("collection_id").notNull().references(() => collections.id, { onDelete: "cascade" }),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
    roomType: text("room_type"),
    productType: text("product_type"),
    shortDescription: text("short_description"),
    description: text("description"),
    price: numeric("price", { precision: 12, scale: 2 }),
    compareAtPrice: numeric("compare_at_price", { precision: 12, scale: 2 }),
    pricingOnRequest: boolean("pricing_on_request").notNull().default(false),
    currency: text("currency").notNull().default("INR"),
    sku: text("sku"),
    stockQuantity: integer("stock_quantity"),
    stockStatus: text("stock_status").notNull().default("unknown"),
    material: text("material"),
    colour: text("colour"),
    finish: text("finish"),
    dimensions: text("dimensions"),
    weight: text("weight"),
    careInstructions: text("care_instructions"),
    deliveryInfo: text("delivery_info"),
    warrantyInfo: text("warranty_info"),
    isCustomisable: boolean("is_customisable").notNull().default(false),
    isPublished: boolean("is_published").notNull().default(false),
    isFeatured: boolean("is_featured").notNull().default(false),
    isBestseller: boolean("is_bestseller").notNull().default(false),
    isDemo: boolean("is_demo").notNull().default(false),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    model3dUrl: text("model_3d_url"),
    model3dPosterUrl: text("model_3d_poster_url"),
    model3dMobileUrl: text("model_3d_mobile_url"),
    model3dFormat: text("model_3d_format"),
    model3dPolyCount: integer("model_3d_poly_count"),
    is3dEnabled: boolean("is_3d_enabled").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("products_slug_unique").on(t.slug),
    index("products_category_idx").on(t.categoryId),
    index("products_published_idx").on(t.isPublished),
  ],
);

export const productImages = pgTable("product_images", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  alt: text("alt").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isPrimary: boolean("is_primary").notNull().default(false),
});

export const productVariants = pgTable("product_variants", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  sku: text("sku"),
  price: numeric("price", { precision: 12, scale: 2 }),
  stockQuantity: integer("stock_quantity"),
  colour: text("colour"),
  finish: text("finish"),
  material: text("material"),
  imageUrl: text("image_url"),
  isActive: boolean("is_active").notNull().default(true),
});

export const product3dMaterials = pgTable("product_3d_materials", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  colourHex: text("colour_hex").notNull().default("#9A7B4F"),
  roughness: numeric("roughness", { precision: 4, scale: 2 }).notNull().default("0.60"),
  metalness: numeric("metalness", { precision: 4, scale: 2 }).notNull().default("0.10"),
  variantId: integer("variant_id"),
});

export const product3dAssets = pgTable("product_3d_assets", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").references(() => products.id, { onDelete: "cascade" }),
  portfolioProjectId: integer("portfolio_project_id"),
  fileUrl: text("file_url").notNull(),
  format: text("format").notNull().default("glb"),
  fileSize: integer("file_size"),
  polyCount: integer("poly_count"),
  posterUrl: text("poster_url"),
  mobileUrl: text("mobile_url"),
  isDemo: boolean("is_demo").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const carts = pgTable(
  "carts",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("carts_user_unique").on(t.userId)],
);

export const cartItems = pgTable("cart_items", {
  id: serial("id").primaryKey(),
  cartId: integer("cart_id").notNull().references(() => carts.id, { onDelete: "cascade" }),
  productId: integer("product_id").notNull(),
  variantId: integer("variant_id"),
  quantity: integer("quantity").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const wishlists = pgTable(
  "wishlists",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("wishlists_user_unique").on(t.userId)],
);

export const wishlistItems = pgTable("wishlist_items", {
  id: serial("id").primaryKey(),
  wishlistId: integer("wishlist_id").notNull().references(() => wishlists.id, { onDelete: "cascade" }),
  productId: integer("product_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    orderNumber: text("order_number").notNull(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    customerName: text("customer_name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    status: text("status").notNull().default("placed"),
    paymentStatus: text("payment_status").notNull().default("pending"),
    subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull().default("0"),
    shippingAmount: numeric("shipping_amount", { precision: 12, scale: 2 }).notNull().default("0"),
    taxAmount: numeric("tax_amount", { precision: 12, scale: 2 }).notNull().default("0"),
    discountAmount: numeric("discount_amount", { precision: 12, scale: 2 }).notNull().default("0"),
    totalAmount: numeric("total_amount", { precision: 12, scale: 2 }).notNull().default("0"),
    currency: text("currency").notNull().default("INR"),
    shippingAddress: jsonb("shipping_address"),
    billingAddress: jsonb("billing_address"),
    notes: text("notes"),
    internalNotes: text("internal_notes"),
    deliveryMethod: text("delivery_method"),
    couponCode: text("coupon_code"),
    trackingInfo: text("tracking_info"),
    idempotencyKey: text("idempotency_key"),
    isDemo: boolean("is_demo").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("orders_number_unique").on(t.orderNumber), index("orders_user_idx").on(t.userId)],
);

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: integer("product_id"),
  variantId: integer("variant_id"),
  productName: text("product_name").notNull(),
  variantName: text("variant_name"),
  imageUrl: text("image_url"),
  sku: text("sku"),
  quantity: integer("quantity").notNull(),
  unitPrice: numeric("unit_price", { precision: 12, scale: 2 }).notNull(),
  lineTotal: numeric("line_total", { precision: 12, scale: 2 }).notNull(),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id, { onDelete: "cascade" }),
  provider: text("provider").notNull().default("razorpay"),
  providerOrderId: text("provider_order_id"),
  providerPaymentId: text("provider_payment_id"),
  providerSignature: text("provider_signature"),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("INR"),
  status: text("status").notNull().default("created"),
  signatureVerified: boolean("signature_verified").notNull().default(false),
  eventId: text("event_id"),
  rawPayload: jsonb("raw_payload"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
});

export const coupons = pgTable(
  "coupons",
  {
    id: serial("id").primaryKey(),
    code: text("code").notNull(),
    type: text("type").notNull().default("percent"),
    value: numeric("value", { precision: 12, scale: 2 }).notNull(),
    minOrderValue: numeric("min_order_value", { precision: 12, scale: 2 }),
    maxUses: integer("max_uses"),
    usedCount: integer("used_count").notNull().default(0),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    isActive: boolean("is_active").notNull().default(false),
    isDemo: boolean("is_demo").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("coupons_code_unique").on(t.code)],
);

export const couponRedemptions = pgTable("coupon_redemptions", {
  id: serial("id").primaryKey(),
  couponId: integer("coupon_id").notNull().references(() => coupons.id, { onDelete: "cascade" }),
  orderId: integer("order_id"),
  userId: integer("user_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  authorName: text("author_name").notNull(),
  rating: integer("rating").notNull(),
  title: text("title"),
  body: text("body").notNull(),
  isVerifiedPurchase: boolean("is_verified_purchase").notNull().default(false),
  isPublished: boolean("is_published").notNull().default(false),
  isDemo: boolean("is_demo").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const customEnquiries = pgTable(
  "custom_enquiries",
  {
    id: serial("id").primaryKey(),
    referenceNumber: text("reference_number").notNull(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    furnitureType: text("furniture_type").notNull(),
    roomType: text("room_type"),
    dimensions: jsonb("dimensions"),
    materialPreference: text("material_preference"),
    finishPreference: text("finish_preference"),
    colourPreference: text("colour_preference"),
    city: text("city"),
    budgetRange: text("budget_range"),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    description: text("description").notNull(),
    preferredContactMethod: text("preferred_contact_method").notNull().default("whatsapp"),
    status: text("status").notNull().default("new"),
    notes: text("notes"),
    isDemo: boolean("is_demo").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("enquiries_reference_unique").on(t.referenceNumber)],
);

export const customEnquiryImages = pgTable("custom_enquiry_images", {
  id: serial("id").primaryKey(),
  enquiryId: integer("enquiry_id").notNull().references(() => customEnquiries.id, { onDelete: "cascade" }),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(),
  data: text("data").notNull(), // base64; served only through admin-authenticated route
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const consultationRequests = pgTable(
  "consultation_requests",
  {
    id: serial("id").primaryKey(),
    referenceNumber: text("reference_number").notNull(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    serviceType: text("service_type").notNull(),
    projectType: text("project_type").notNull().default("residential"),
    city: text("city").notNull(),
    preferredDate: text("preferred_date").notNull(),
    preferredTimeSlot: text("preferred_time_slot").notNull(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    requirements: text("requirements"),
    budgetRange: text("budget_range"),
    status: text("status").notNull().default("pending"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("consultations_reference_unique").on(t.referenceNumber)],
);

export const portfolioProjects = pgTable(
  "portfolio_projects",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    category: text("category").notNull(),
    description: text("description"),
    coverImageUrl: text("cover_image_url"),
    walkthroughUrl: text("walkthrough_url"),
    isPublished: boolean("is_published").notNull().default(true),
    isDemo: boolean("is_demo").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("portfolio_slug_unique").on(t.slug)],
);

export const portfolioImages = pgTable("portfolio_images", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => portfolioProjects.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  alt: text("alt").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  authorName: text("author_name").notNull(),
  source: text("source").notNull().default("demo"),
  rating: integer("rating").notNull().default(5),
  quote: text("quote").notNull(),
  isVerified: boolean("is_verified").notNull().default(false),
  isPublished: boolean("is_published").notNull().default(false),
  isDemo: boolean("is_demo").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const roomScenes = pgTable("room_scenes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  roomType: text("room_type").notNull(),
  imageUrl: text("image_url"),
  isPublished: boolean("is_published").notNull().default(true),
  isDemo: boolean("is_demo").notNull().default(true),
});

export const roomSceneObjects = pgTable("room_scene_objects", {
  id: serial("id").primaryKey(),
  sceneId: integer("scene_id").notNull().references(() => roomScenes.id, { onDelete: "cascade" }),
  productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  x: numeric("x", { precision: 6, scale: 2 }).notNull().default("50"),
  y: numeric("y", { precision: 6, scale: 2 }).notNull().default("70"),
  rotation: integer("rotation").notNull().default(0),
  scale: numeric("scale", { precision: 4, scale: 2 }).notNull().default("1"),
  finishColour: text("finish_colour").notNull().default("#9A7B4F"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const savedRoomDesigns = pgTable("saved_room_designs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  roomType: text("room_type").notNull(),
  sceneId: integer("scene_id"),
  payload: jsonb("payload").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const newsletterSubscribers = pgTable(
  "newsletter_subscribers",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    source: text("source").notNull().default("footer"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("newsletter_email_unique").on(t.email)],
);

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  city: text("city"),
  enquiryType: text("enquiry_type").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("new"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  label: text("label"),
  group: text("group").notNull().default("general"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const policyPages = pgTable(
  "policy_pages",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    content: text("content").notNull(),
    isTemplate: boolean("is_template").notNull().default(true),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("policy_slug_unique").on(t.slug)],
);

export const mediaAssets = pgTable("media_assets", {
  id: serial("id").primaryKey(),
  url: text("url").notNull(),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(),
  alt: text("alt"),
  isDemo: boolean("is_demo").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const mediaFiles = pgTable("media_files", {
  assetId: integer("asset_id").primaryKey().references(() => mediaAssets.id, { onDelete: "cascade" }),
  data: text("data").notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  actorId: integer("actor_id"),
  actorEmail: text("actor_email"),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id"),
  details: jsonb("details"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Product = typeof products.$inferSelect;
export type ProductImage = typeof productImages.$inferSelect;
export type ProductVariant = typeof productVariants.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Collection = typeof collections.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type CustomEnquiry = typeof customEnquiries.$inferSelect;
export type ConsultationRequest = typeof consultationRequests.$inferSelect;
export type PortfolioProject = typeof portfolioProjects.$inferSelect;
export type Testimonial = typeof testimonials.$inferSelect;
export type PolicyPage = typeof policyPages.$inferSelect;
export type User = typeof users.$inferSelect;
export type RoomScene = typeof roomScenes.$inferSelect;
export type RoomSceneObject = typeof roomSceneObjects.$inferSelect;
