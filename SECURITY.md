# Security notes

- **No secrets in the repository or client bundle.** Razorpay key secret and webhook secret are read only in server modules (`src/lib/razorpay.ts`, route handlers). Only `NEXT_PUBLIC_RAZORPAY_KEY_ID` reaches the browser.
- **Sessions:** random 256-bit tokens, SHA-256 hashed at rest in `sessions`, delivered as `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookies with a 7-day expiry. Passwords use scrypt with per-user salt and timing-safe comparison.
- **Authorisation:** `requireAdmin()` is called in every admin layout/page/action; customer pages query by the session user id, never by client-supplied ids. Admin consoles are `noindex`.
- **Row-level-equivalent rules (Postgres/Drizzle):** products/categories are read publicly only when published/enabled; orders, addresses, enquiries, consultations and saved designs are filtered by `user_id`; payment records are never exposed to customers; admin data requires a staff role.
- **Uploads:** enquiry images are validated (MIME + 5 MB each), stored base64 in the DB and delivered only by `/api/admin/enquiry-images/[id]` after `requireAdmin()` — they are not listable and not cached. Media library uploads are intentionally public (`/api/media/[id]`) with MIME/size checks (image 5 MB, GLB 15 MB).
- **Payments:** Razorpay orders are created server-side. Success requires HMAC-SHA256 signature verification (`order_id|payment_id`) or a webhook with a verified `x-razorpay-signature`. Webhook events are recorded with an idempotency key; duplicates are acknowledged without state change. Invalid signatures mark the payment failed and never confirm an order.
- **Abuse controls:** in-process rate limiting on login, registration and payment-verification endpoints; enquiry duplicate suppression (recent phone + identical description) plus a client idempotency key.
- **Validation:** all writes parse input with Zod or explicit server-side coercion; negative prices/quantities, invalid Indian mobile numbers, invalid pincodes/states and unaccepted terms are rejected. Slugs/SKUs rely on unique indexes.
- **Headers:** CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options` set in `next.config.ts`. CSRF is mitigated by SameSite cookies + Next.js server-action origin checks; no state-changing GET endpoints exist.
- **Audit:** create/update/delete/login/payment events write to `audit_logs` with actor, entity and correlation details.
- **Error handling:** users see human-readable messages; stack traces and schema details never render.
