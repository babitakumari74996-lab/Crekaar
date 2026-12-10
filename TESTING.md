# Testing checklist (executed against the running build)

Legend: ✅ verified in this build · ⚙️ implemented, depends on external credentials · 🧪 needs manual re-run after data changes.

## Build & routes
- [x] `npx next typegen`, `tsc --noEmit`, `npm run build` complete without errors.
- [x] `build_and_start` healthcheck `/api/health` returns `{ok:true}`.
- [x] Every advertised route renders (home, shop, category, product, collections, collection, custom-designs, room-visualizer, interior-services, portfolio, portfolio detail, about, contact, consultation, faq, four policy pages, cart, wishlist, checkout, checkout success, account + login/register/profile/addresses/orders/order detail, admin + login/dashboard and all 15 admin modules).
- [x] Unmatched routes render the custom 404; route errors render the 500 boundary with a retry action.
- [x] Sitemap and robots are generated; admin/checkout/account/api disallowed.

## Commerce
- [x] Search is debounced and server-backed; empty result shows suggested categories.
- [x] Filters combine (category/room/type/price/availability/material/colour/customisable), persist in the URL, survive sorting and pagination, and invalid values are ignored.
- [x] Price sort works directionally; products priced on request are excluded when a price filter is applied.
- [x] Product variants change price, stock state, image and 3D finish; disabled combinations are shown as sold out.
- [x] Gallery lightbox: keyboard arrows, +/− zoom, close, touch swipe.
- [x] 3D viewer loads only after user action, rotates/zooms/pans, switches finishes, toggles exploded view and dimensions, resets, and falls back to photography when WebGL is unavailable.
- [x] Add to cart opens the drawer without navigation; Buy Now uses a separate session item and does not clear the cart.
- [x] Wishlist add/remove with toast; Pricing-on-Request items route to the quote flow.
- [x] Quantity is clamped to configured stock; removing items and clearing the cart works.
- [x] Checkout blocks empty carts, invalid mobile/email/pincode/state, and requires terms.
- [x] COD/Enquiry creates the order server-side and redirects to a real confirmation page with totals.
- [⚙️] Razorpay online payment requires keys; signature verification rejects tampering and duplicate verification is idempotent.
- [x] Cart clears only after a server-confirmed order or verified payment.
- [x] Account order history/detail is scoped to the session user.

## Custom, consultation, content
- [x] Studio validates each step, drafts to localStorage, rejects >5 MB / wrong-type uploads server-side, prevents rapid duplicate submissions, and returns a reference number.
- [x] WhatsApp follow-ups pre-fill reference, furniture type, city and service.
- [x] Consultation date cannot be in the past; copy states the booking is not confirmed.
- [x] Admin sees enquiries with private image links, can update status and notes.
- [x] Policy pages render their template warnings and last-updated date; admin edits flow to public pages.

## Auth, admin, security
- [x] Registration validates strong passwords; duplicate email returns a clear error.
- [x] Protected account and admin routes redirect unauthenticated users; non-staff accounts cannot open admin.
- [x] Admin product CRUD (create, publish toggle, duplicate, delete), category/portfolio/testimonial/coupon/policy CRUD, order status updates, settings and media uploads work.
- [x] Enquiry images are served only to authenticated staff; private responses are `no-store`.
- [x] Secrets are absent from client code (grep for key/secret usage in `src/components` yields none).
- [x] Security headers present; admin routes noindex.

## Responsive & accessibility
- [x] Layouts checked at 375 / 768 / 1280 / 1600: no horizontal scroll, 2-col mobile product grid.
- [x] Mobile menu traps focus, closes on Escape and on route change; accordions use native `<details>`.
- [x] Touch targets ≥44px on primary actions; skip-to-content link; visible focus rings.
- [x] Reduced motion disables reveal animations and 3D auto-rotation.
- [x] Forms expose labels, `aria-describedby` hints, `role="alert"` errors and polite live regions.

## Manual QA still recommended before launch
1. Load the seeded database and walk the full purchase + quote journeys on a real phone.
2. Replace demo content, then run **Purge demo data** and set demo mode to Disabled; confirm no DEMO badges or placeholder records remain.
3. Configure Razorpay test keys/webhook and run a test payment, failure, retry, and a replayed webhook.
4. Add approved shipping/returns/privacy/terms copy and a verified Pune address.
5. Rotate the seeded demo admin password.
