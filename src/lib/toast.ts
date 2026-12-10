export type ToastTone = "success" | "error" | "info";

export function toast(message: string, tone: ToastTone = "info") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("crekaar:toast", { detail: { message, tone, id: Date.now() + Math.random() } }));
}

export const WHATSAPP_MESSAGES = {
  general: "Hi Crekaar, I would like to discuss a custom furniture / interior project.",
  product: (name: string, url: string) => `Hi Crekaar, I'm interested in ${name} (${url}). Could you share more details?`,
  custom: (ref: string, type: string, city: string) =>
    `Hi Crekaar, I've submitted a custom furniture enquiry. Reference: ${ref}. Furniture type: ${type}. City: ${city}.`,
  consultation: (ref: string, service: string) =>
    `Hi Crekaar, I've requested a consultation. Reference: ${ref}. Service: ${service}.`,
  order: (orderId: string) => `Hi Crekaar, I need help with order ${orderId}.`,
};
