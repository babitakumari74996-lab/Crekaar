import { PORTFOLIO_CATEGORIES } from "@/lib/content";

export type FieldType = "text" | "textarea" | "number" | "checkbox" | "select" | "date" | "email";

export type FieldConfig = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  hint?: string;
  wide?: boolean;
};

export type ResourceConfig = {
  key: string;
  title: string;
  description: string;
  fields: FieldConfig[];
  columns: { name: string; label: string }[];
  demoAware?: boolean;
};

export const RESOURCES: Record<string, ResourceConfig> = {
  categories: {
    key: "categories",
    title: "Categories",
    description: "Room and product categories. Products cannot be deleted if assigned — reassign them first.",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", required: true, hint: "URL-safe, unique" },
      { name: "description", label: "Description", type: "textarea", wide: true },
      { name: "imageUrl", label: "Image URL", type: "text", wide: true },
      { name: "parentId", label: "Parent category ID", type: "number" },
      { name: "sortOrder", label: "Sort order", type: "number" },
      { name: "seoTitle", label: "SEO title", type: "text" },
      { name: "seoDescription", label: "SEO description", type: "textarea", wide: true },
      { name: "isEnabled", label: "Enabled", type: "checkbox" },
    ],
    columns: [
      { name: "name", label: "Name" },
      { name: "slug", label: "Slug" },
      { name: "sortOrder", label: "Order" },
      { name: "isEnabled", label: "Enabled" },
    ],
    demoAware: true,
  },
  portfolio: {
    key: "portfolio",
    title: "Portfolio",
    description: "Portfolio projects. Only publish what the business has verified — demo entries stay labelled.",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", required: true },
      { name: "category", label: "Category", type: "select", required: true, options: PORTFOLIO_CATEGORIES.map((c) => ({ value: c, label: c })) },
      { name: "description", label: "Description", type: "textarea", wide: true },
      { name: "coverImageUrl", label: "Cover image URL", type: "text", wide: true },
      { name: "walkthroughUrl", label: "3D walkthrough URL", type: "text", hint: "Optional — omit rather than fabricate" },
      { name: "sortOrder", label: "Sort order", type: "number" },
      { name: "seoTitle", label: "SEO title", type: "text" },
      { name: "seoDescription", label: "SEO description", type: "textarea", wide: true },
      { name: "isPublished", label: "Published", type: "checkbox" },
    ],
    columns: [
      { name: "title", label: "Title" },
      { name: "category", label: "Category" },
      { name: "isPublished", label: "Published" },
      { name: "isDemo", label: "Demo" },
    ],
    demoAware: true,
  },
  testimonials: {
    key: "testimonials",
    title: "Testimonials",
    description: "Only verified testimonials with a real source should be published. Demo entries must stay marked DEMO.",
    fields: [
      { name: "authorName", label: "Author / attribution", type: "text", required: true },
      { name: "source", label: "Source", type: "select", options: [{ value: "google", label: "Google review" }, { value: "demo", label: "Demo" }, { value: "direct", label: "Direct" }] },
      { name: "rating", label: "Rating (1–5)", type: "number" },
      { name: "quote", label: "Quote", type: "textarea", required: true, wide: true },
      { name: "sortOrder", label: "Sort order", type: "number" },
      { name: "isVerified", label: "Verified", type: "checkbox" },
      { name: "isPublished", label: "Published", type: "checkbox" },
    ],
    columns: [
      { name: "authorName", label: "Author" },
      { name: "source", label: "Source" },
      { name: "rating", label: "Rating" },
      { name: "isPublished", label: "Published" },
      { name: "isDemo", label: "Demo" },
    ],
    demoAware: true,
  },
  coupons: {
    key: "coupons",
    title: "Coupons",
    description: "Coupons are disabled until enabled in Settings. Codes are validated server-side at checkout.",
    fields: [
      { name: "code", label: "Code", type: "text", required: true },
      { name: "type", label: "Type", type: "select", options: [{ value: "percent", label: "Percentage" }, { value: "fixed", label: "Fixed amount" }] },
      { name: "value", label: "Value", type: "number", required: true },
      { name: "minOrderValue", label: "Minimum order value", type: "number" },
      { name: "maxUses", label: "Maximum uses", type: "number" },
      { name: "expiresAt", label: "Expires on", type: "date" },
      { name: "isActive", label: "Active", type: "checkbox" },
    ],
    columns: [
      { name: "code", label: "Code" },
      { name: "type", label: "Type" },
      { name: "value", label: "Value" },
      { name: "usedCount", label: "Used" },
      { name: "isActive", label: "Active" },
    ],
    demoAware: true,
  },
  policies: {
    key: "policies",
    title: "Policy pages",
    description: "Policy content shown on the public site. Template text must remain marked until approved copy is supplied.",
    fields: [
      { name: "slug", label: "Slug", type: "text", required: true },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "content", label: "Content", type: "textarea", required: true, wide: true },
      { name: "isTemplate", label: "Template — awaiting business configuration", type: "checkbox" },
    ],
    columns: [
      { name: "title", label: "Title" },
      { name: "slug", label: "Slug" },
      { name: "isTemplate", label: "Template" },
    ],
  },
};

export type AdminRecord = Record<string, string | number | boolean | null>;

export function groupSettings(settings: { key: string; value: string; label: string | null; group: string }[]) {
  const groups: Record<string, typeof settings> = {};
  for (const row of settings) {
    groups[row.group] = groups[row.group] ?? [];
    groups[row.group].push(row);
  }
  return groups;
}
