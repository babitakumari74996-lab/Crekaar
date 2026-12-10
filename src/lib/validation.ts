import { z } from "zod";
import { INDIAN_STATES } from "./utils";

export const indianMobile = /^[6-9]\d{9}$/;
export const pincodeRegex = /^\d{6}$/;

const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, "").replace(/^\+91/, ""))
  .refine((v) => indianMobile.test(v), "Enter a valid 10-digit Indian mobile number starting 6–9");

const optionalPhone = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v.replace(/[\s-]/g, "").replace(/^\+91/, "") : ""))
  .refine((v) => v === "" || indianMobile.test(v), "Enter a valid 10-digit Indian mobile number");

const email = z.string().trim().toLowerCase().email("Enter a valid email address");
const name = z.string().trim().min(2, "Enter at least 2 characters").max(80, "Maximum 80 characters");

export const newsletterSchema = z.object({ email, source: z.string().default("footer") });

export const contactSchema = z.object({
  name,
  phone,
  email,
  city: z.string().trim().max(80).optional().or(z.literal("")),
  enquiryType: z.enum(["product", "custom-furniture", "interior-design", "consultation", "order-support", "other"]),
  message: z.string().trim().min(10, "Tell us a little more (10 characters minimum)").max(3000),
  consent: z.literal(true, { message: "Please agree to be contacted about your enquiry" }),
});

export const addressSchema = z.object({
  fullName: name,
  phone,
  email: email.optional().or(z.literal("")),
  line1: z.string().trim().min(5, "Address is too short").max(200),
  line2: z.string().trim().max(200).optional().or(z.literal("")),
  landmark: z.string().trim().max(120).optional().or(z.literal("")),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().refine((v) => INDIAN_STATES.includes(v), "Select a valid Indian state"),
  pincode: z.string().trim().regex(pincodeRegex, "Enter a valid 6-digit pincode"),
  type: z.enum(["home", "office", "other"]).default("home"),
  isDefault: z.boolean().optional(),
});

export const customEnquirySchema = z.object({
  furnitureType: z.enum(["sofa", "bed", "wardrobe", "dining-table", "modular-kitchen", "storage-unit", "chair", "coffee-table", "other"]),
  roomType: z.enum(["living-room", "bedroom", "dining-room", "kitchen", "study", "commercial"]),
  width: z.string().trim().optional().or(z.literal("")),
  height: z.string().trim().optional().or(z.literal("")),
  depth: z.string().trim().optional().or(z.literal("")),
  unit: z.enum(["mm", "cm", "inch", "ft"]).default("mm"),
  materialPreference: z.string().trim().max(120).optional().or(z.literal("")),
  finishPreference: z.string().trim().max(120).optional().or(z.literal("")),
  colourPreference: z.string().trim().max(120).optional().or(z.literal("")),
  city: z.enum(["Amravati", "Pune", "Other"]),
  budgetRange: z.string().trim().max(60).optional().or(z.literal("")),
  name,
  phone,
  email,
  description: z.string().trim().min(20, "Please describe what you want to create (20 characters minimum)").max(3000),
  preferredContactMethod: z.enum(["phone", "whatsapp", "email"]),
  consent: z.literal(true, { message: "Please agree to be contacted about this enquiry" }),
  idempotencyKey: z.string().trim().min(8),
  productContext: z.string().trim().optional().or(z.literal("")),
});

export const consultationSchema = z.object({
  serviceType: z.enum(["architecture", "interior-design", "custom-furniture", "modular-kitchen", "home-automation", "construction", "other"]),
  projectType: z.enum(["residential", "commercial"]),
  city: z.string().trim().min(2, "City is required").max(80),
  preferredDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a preferred date")
    .refine((v) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return new Date(`${v}T00:00:00`) >= today;
    }, "Preferred date cannot be in the past"),
  preferredTimeSlot: z.enum(["10:00–12:00", "12:00–14:00", "14:00–16:00", "16:00–18:00", "18:00–20:00"]),
  name,
  phone,
  email,
  requirements: z.string().trim().max(2000).optional().or(z.literal("")),
  budgetRange: z.string().trim().max(60).optional().or(z.literal("")),
  consent: z.literal(true, { message: "Please agree to be contacted to confirm availability" }),
});

export const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        variantId: z.number().int().positive().nullable().optional(),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1, "Your cart is empty"),
  customerName: name,
  email,
  phone,
  line1: z.string().trim().min(5, "Address is too short").max(200),
  line2: z.string().trim().max(200).optional().or(z.literal("")),
  landmark: z.string().trim().max(120).optional().or(z.literal("")),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().refine((v) => INDIAN_STATES.includes(v), "Select a valid Indian state"),
  pincode: z.string().trim().regex(pincodeRegex, "Enter a valid 6-digit pincode"),
  addressType: z.enum(["home", "office", "other"]).default("home"),
  saveAddress: z.boolean().optional(),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  deliveryMethod: z.enum(["standard", "enquiry"]).default("standard"),
  paymentMethod: z.enum(["razorpay", "cod"]),
  couponCode: z.string().trim().max(40).optional().or(z.literal("")),
  terms: z.literal(true, { message: "Please accept the terms and policies" }),
  idempotencyKey: z.string().trim().min(8),
  coupon: z.object({ code: z.string(), discount: z.number().min(0) }).nullable().optional(),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
  returnTo: z.string().optional(),
});

export const registerSchema = z.object({
  name,
  email,
  phone,
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .regex(/[A-Z]/, "Include one uppercase letter")
    .regex(/[a-z]/, "Include one lowercase letter")
    .regex(/\d/, "Include one number"),
  consent: z.literal(true, { message: "Please accept the terms and privacy policy" }),
});

export const profileSchema = z.object({
  name,
  phone: optionalPhone,
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().or(z.literal("")),
  body: z.string().trim().min(10, "Write at least 10 characters").max(1500),
});

export const newsletterOk = newsletterSchema;
export const budgetRanges = ["Under ₹25,000", "₹25,000 – ₹75,000", "₹75,000 – ₹2,00,000", "₹2,00,000 – ₹5,00,000", "Above ₹5,00,000", "Not sure / need guidance"];
