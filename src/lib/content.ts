/**
 * Verified Crekaar content only. Nothing here invents prices, delivery promises,
 * warranties, awards or unverified facts. See README for the source-of-truth list.
 */

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop", mega: "shop" as const },
  { href: "/collections", label: "Collections", mega: "collections" as const },
  { href: "/custom-designs", label: "Custom Designs" },
  { href: "/interior-services", label: "Interior Services" },
];

export const SHOP_MEGA_COLUMNS = [
  {
    title: "Rooms",
    links: [
      { label: "Living Room", href: "/shop/living-room" },
      { label: "Dining Room", href: "/shop/dining-room" },
      { label: "Bedroom", href: "/shop/bedroom" },
      { label: "Modular Kitchens", href: "/shop/modular-kitchens" },
    ],
  },
  {
    title: "Furniture",
    links: [
      { label: "Sofas", href: "/shop/sofas" },
      { label: "Chairs", href: "/shop/chairs" },
      { label: "Coffee Tables", href: "/shop/coffee-tables" },
      { label: "Dining Tables", href: "/shop/dining-tables" },
      { label: "Beds", href: "/shop/beds" },
      { label: "Wardrobes", href: "/shop/wardrobes" },
    ],
  },
  {
    title: "Made to measure",
    links: [
      { label: "Custom Designs Studio", href: "/custom-designs" },
      { label: "Room Visualiser", href: "/custom-designs/room-visualizer" },
      { label: "Storage", href: "/shop/storage" },
      { label: "Home Furnishing", href: "/shop/home-furnishing" },
    ],
  },
];

export const SERVICES = [
  {
    slug: "architecture",
    title: "Architecture",
    blurb: "Architecture as the starting point of the space — planned by Crekaar Interiors & Architects.",
  },
  {
    slug: "interior-design",
    title: "Complete interior design",
    blurb: "Complete interior design, developed through the blueprint and digital prototype stages before production.",
  },
  {
    slug: "custom-furniture",
    title: "Custom furniture",
    blurb: "Custom furniture manufactured in Crekaar's own workshop, with CNC cutting, shaping and edge-banding.",
  },
  {
    slug: "modular-kitchens",
    title: "Modular kitchens",
    blurb: "Modular kitchens planned around your workflow, produced in-house and assembled on site.",
  },
  {
    slug: "customised-modular",
    title: "Customised modular furniture",
    blurb: "Wardrobes, storage and modular units adapted to your room instead of a fixed catalogue size.",
  },
  {
    slug: "home-furnishing",
    title: "Home furnishing",
    blurb: "Home furnishing and soft furnishing selected to finish the interior.",
  },
  {
    slug: "upholstery",
    title: "Upholstery",
    blurb: "Upholstery work for seating and beds, coordinated with the rest of the interior.",
  },
  {
    slug: "home-automation",
    title: "Home automation",
    blurb: "Home automation integrated into the interior plan where the project calls for it.",
  },
  {
    slug: "construction",
    title: "Construction",
    blurb: "Construction delivered alongside interior and furniture work under one team.",
  },
  {
    slug: "project-management",
    title: "Project management",
    blurb: "Project management from blueprint to the final on-site assembly.",
  },
];

export const PROCESS_STEPS = [
  {
    number: "01",
    title: "The Blueprint",
    body: "We start with the drawing: measurements, constraints and how you want the space to work.",
  },
  {
    number: "02",
    title: "The Digital Prototype",
    body: "3D renders and material samples let you see the proposal before anything is cut.",
  },
  {
    number: "03",
    title: "The Precision Craft",
    body: "CNC cutting, shaping and edge-banding in our own automated workshop floor.",
  },
  {
    number: "04",
    title: "The Seamless Reveal",
    body: "On-site assembly with minimal noise and mess, followed by handover.",
  },
];

export const VALUES = ["Honesty", "Passion", "Teamwork", "Relationship", "Quality", "Innovation", "Sustainability"];

export const PORTFOLIO_CATEGORIES = [
  "Children’s bedroom",
  "Kitchen and dining",
  "Living and dining",
  "Breakfast kitchen",
  "Modular kitchen",
  "Bedroom and study",
  "Sparta the Gym",
  "Living Room",
  "Dining Room",
  "Bedroom",
  "Storage",
];

export const FAQS = [
  {
    q: "Where is Crekaar based?",
    a: "Crekaar Interiors & Architects has two offices in Maharashtra: the main office in Pune and a second office in Amravati. The Amravati address is D16, Old Badnera bypass, MIDC Rd, MIDC, Amravati, Maharashtra 444606.",
  },
  {
    q: "What does Crekaar make in-house?",
    a: "Custom furniture is manufactured in Crekaar's own workshop, using CNC cutting, shaping and edge-banding, followed by on-site assembly with minimal noise and mess.",
  },
  {
    q: "How do I get pricing for a custom piece?",
    a: "Custom furniture, modular kitchens and complete interiors are priced after a conversation about dimensions, materials and finishes. Use the Custom Designs Studio or request a consultation; the platform never shows a fabricated price for custom work.",
  },
  {
    q: "Can I see a product in 3D before ordering?",
    a: "Products with a 3D asset available show a 3D tab on the product page. You can rotate, zoom and change the finish. Every 3D view also has a text and gallery equivalent, and the viewer is skipped on reduced-motion or unsupported devices.",
  },
  {
    q: "How do I contact Crekaar?",
    a: "Call or WhatsApp +91 80900 40088. Working hours are Monday closed and Tuesday–Sunday, 10:00 AM – 8:00 PM. You can also submit the contact form or a custom enquiry on this site.",
  },
  {
    q: "When is a consultation confirmed?",
    a: "Submitting the consultation form creates a request with a reference number. It is not a confirmed booking — the team will contact you to confirm availability.",
  },
  {
    q: "Are the prices on this site final?",
    a: "If the demo catalogue banner is visible, every product and price is a placeholder for demonstration. Live pricing, delivery and warranty information will only appear once the business configures it in the admin panel.",
  },
];

export const FURNITURE_TYPES = [
  { value: "sofa", label: "Sofa" },
  { value: "bed", label: "Bed" },
  { value: "wardrobe", label: "Wardrobe" },
  { value: "dining-table", label: "Dining table" },
  { value: "modular-kitchen", label: "Modular kitchen" },
  { value: "storage-unit", label: "Storage unit" },
  { value: "chair", label: "Chair" },
  { value: "coffee-table", label: "Coffee table" },
  { value: "other", label: "Other" },
];

export const ROOM_TYPES = [
  { value: "living-room", label: "Living room" },
  { value: "bedroom", label: "Bedroom" },
  { value: "dining-room", label: "Dining room" },
  { value: "kitchen", label: "Kitchen" },
  { value: "study", label: "Study" },
  { value: "commercial", label: "Commercial" },
];

export const SERVICE_TYPES = [
  { value: "architecture", label: "Architecture" },
  { value: "interior-design", label: "Interior design" },
  { value: "custom-furniture", label: "Custom furniture" },
  { value: "modular-kitchen", label: "Modular kitchen" },
  { value: "home-automation", label: "Home automation" },
  { value: "construction", label: "Construction" },
  { value: "other", label: "Other" },
];

export const CONSULTATION_SLOTS = ["10:00–12:00", "12:00–14:00", "14:00–16:00", "16:00–18:00", "18:00–20:00"];

export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name-asc", label: "Name: A–Z" },
];

export const PAGE_SIZES = [12, 24, 48];

export const AVAILABILITY_OPTIONS = [
  { value: "in_stock", label: "In stock (demo stock data)" },
  { value: "made_to_order", label: "Made to order" },
  { value: "pricing_on_request", label: "Pricing on request" },
];

export const CONTACT_ENQUIRY_TYPES = [
  { value: "product", label: "Product question" },
  { value: "custom-furniture", label: "Custom furniture" },
  { value: "interior-design", label: "Interior design" },
  { value: "consultation", label: "Consultation" },
  { value: "order-support", label: "Order support" },
  { value: "other", label: "Other" },
];

export const POLICY_LINKS = [
  { href: "/faq", label: "FAQ" },
  { href: "/shipping-policy", label: "Shipping Policy" },
  { href: "/returns-cancellation-policy", label: "Returns & Cancellation" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
];

export const SERVICE_ANCHOR_MAP: Record<string, string> = {
  architecture: "architecture",
  "interior-design": "interior-design",
  "custom-furniture": "custom-furniture",
  "modular-kitchen": "modular-kitchens",
  "home-automation": "home-automation",
  construction: "construction",
  other: "interior-design",
};

export const ADMIN_NAV = [
  { href: "/admin/dashboard", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/enquiries", label: "Custom enquiries" },
  { href: "/admin/consultations", label: "Consultations" },
  { href: "/admin/portfolio", label: "Portfolio" },
  { href: "/admin/testimonials", label: "Testimonials" },
  { href: "/admin/coupons", label: "Coupons" },
  { href: "/admin/shipping", label: "Shipping" },
  { href: "/admin/content", label: "Content & policies" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/three-assets", label: "3D assets" },
];
