export const ORDER_STATUSES = ["placed", "confirmed", "processing", "ready", "shipped", "delivered", "cancelled"] as const;
export const PAYMENT_STATUSES = ["pending", "awaiting_payment", "paid", "cod", "failed", "refunded"] as const;
export const ENQUIRY_STATUSES = ["new", "contacted", "quoted", "won", "lost", "closed"] as const;
export const CONSULTATION_STATUSES = ["pending", "contacted", "scheduled", "completed", "cancelled"] as const;
