/**
 * Crekaar demo seed. EVERY catalogue, portfolio, review and testimonial record
 * written here is explicitly flagged is_demo = true and is purgeable from
 * Admin → Settings → "Purge demo data".
 *
 * Never treat seeded prices / stock / projects as real Crekaar data.
 * Usage: node scripts/seed.mjs
 */
import "dotenv/config";
import { scryptSync, randomBytes } from "node:crypto";
import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${key}`;
}

const IMG = (id, w = 1000, h = 1250) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${h}&fit=crop`;
const WIDE = (id) => IMG(id, 1600, 1000);

const categories = [
  ["Living Room", "living-room", "Room", "living-room", 11295731, "Complete living room settings, planned around how you actually live."],
  ["Sofas", "sofas", "Product", "living-room", 20337842, "Deep-seated sofas built on solid frames in our Amravati workshop."],
  ["Chairs", "chairs", "Product", "living-room", 18829799, "Accent and dining chairs with shaped timber and tailored upholstery."],
  ["Coffee Tables", "coffee-tables", "Product", "living-room", 7034604, "Low tables in solid wood and stone-inspired finishes."],
  ["Dining Room", "dining-room", "Room", "living-room", 7534295, "Dining rooms designed around the table, the light and the gathering."],
  ["Dining Tables", "dining-tables", "Product", "living-room", 7534295, "Solid timber dining tables, sized to your room."],
  ["Bedroom", "bedroom", "Room", "living-room", 15867752, "Quiet bedrooms with considered storage and soft light."],
  ["Beds", "beds", "Product", "living-room", 15867752, "Upholstered and timber beds with matching bedside pieces."],
  ["Wardrobes", "wardrobes", "Product", "living-room", 12277020, "Customised modular wardrobes with internal planning."],
  ["Storage", "storage", "Product", "living-room", 12277014, "Sideboards, consoles and media units for everyday clutter."],
  ["Modular Kitchens", "modular-kitchens", "Room", "living-room", 7535050, "Modular kitchens cut and edge-banded in our own workshop."],
  ["Home Furnishing", "home-furnishing", "Product", "living-room", 11701157, "Upholstery, curtains and soft furnishing made to measure."],
];

const products = [
  {
    name: "Aster Lounge Sofa", slug: "aster-lounge-sofa", category: "sofas", room: "living-room", type: "sofa",
    short: "A low, generous three-seater in a warm woven upholstery.",
    description: "The Aster is a deep three-seater proportioned for long evenings. Solid hardwood frame, high-resilience foam, and a tailored cover finished in our workshop. Shown in demo upholstery.",
    price: 84500, compare: 96000, stock: 4, status: "in_stock", img: 20337842, img2: 12289388,
    material: "Solid hardwood frame, woven upholstery", colour: "Sand", finish: "Matte", dims: "W 2260 × D 940 × H 780 mm",
    variants: [["Sand weave", "Sand", "#C9B79A", 84500, 4], ["Olive weave", "Olive", "#6E7355", 86900, 2], ["Stone bouclé", "Stone", "#B8AFA2", 89500, 0]],
    materials3d: [["Sand weave", "#C9B79A", "0.85", "0.02"], ["Olive weave", "#6E7355", "0.85", "0.02"], ["Stone bouclé", "#B8AFA2", "0.95", "0"]],
  },
  {
    name: "Nira Three-Seater", slug: "nira-three-seater", category: "sofas", room: "living-room", type: "sofa",
    short: "A tailored sofa with a slim arm and a quiet silhouette.",
    description: "A slimmer alternative to Aster, made to order in the upholstery you choose. Pricing depends on dimensions, upholstery and internal configuration, so it is quoted after a short conversation.",
    price: null, pricingOnRequest: true, stock: null, status: "made_to_order", img: 27459712, img2: 11701157,
    material: "Hardwood frame, customer-selected upholstery", colour: "To select", finish: "To select", dims: "Made to your dimensions", custom: true,
    variants: [["Made to measure", "To select", "#9A7B4F", null, null]],
    materials3d: [["Oak", "#B08A5A", "0.7", "0.05"], ["Walnut", "#6E4B34", "0.65", "0.05"]],
  },
  {
    name: "Kaya Accent Chair", slug: "kaya-accent-chair", category: "chairs", room: "living-room", type: "chair",
    short: "A sculpted accent chair with a hand-shaped timber frame.",
    description: "Kaya pairs a shaped solid-timber frame with a moulded seat and back. Each frame is cut, shaped and edge-banded in our workshop, then assembled on site with minimal mess.",
    price: 24900, stock: 8, status: "in_stock", img: 18829799, img2: 7034604,
    material: "Solid ash timber, moulded seat", colour: "Natural oak", finish: "Satin", dims: "W 620 × D 640 × H 790 mm",
    variants: [["Natural oak", "Natural oak", "#B08A5A", 24900, 8], ["Smoked oak", "Smoked oak", "#7A5A3C", 26500, 3]],
    materials3d: [["Natural oak", "#B08A5A", "0.6", "0.05"], ["Smoked oak", "#7A5A3C", "0.6", "0.05"], ["Oxidised bronze", "#9A7B4F", "0.35", "0.8"]],
  },
  {
    name: "Fold Coffee Table", slug: "fold-coffee-table", category: "coffee-tables", room: "living-room", type: "coffee-table",
    short: "A low table with a folded, edge-banded profile.",
    description: "Fold is built from a single continuous profile, cut on the CNC and edge-banded for a precise seam. Shown in demo finish.",
    price: 32500, stock: 5, status: "in_stock", img: 12277020, img2: 12277216,
    material: "Engineered timber, oak veneer", colour: "Warm oak", finish: "Matte lacquer", dims: "W 1100 × D 600 × H 380 mm",
    variants: [["Warm oak", "Warm oak", "#B08A5A", 32500, 5], ["Fumed oak", "Fumed oak", "#5E4630", 34200, 2]],
    materials3d: [["Warm oak", "#B08A5A", "0.55", "0.02"], ["Fumed oak", "#5E4630", "0.55", "0.02"]],
  },
  {
    name: "Kanso Dining Table", slug: "kanso-dining-table", category: "dining-tables", room: "dining-room", type: "dining-table",
    short: "A six-seater in solid timber with a softly chamfered edge.",
    description: "Kanso is a calm six-seater built for daily use. Timber sections, apron and legs are CNC-cut for accuracy and assembled by hand. Sizes can be adapted in the Custom Designs Studio.",
    price: 78000, stock: 3, status: "in_stock", img: 7534295, img2: 7534296,
    material: "Solid teak, natural oil", colour: "Teak", finish: "Oil", dims: "L 1800 × W 900 × H 760 mm",
    variants: [["Teak 1800", "Teak", "#8B5E3C", 78000, 3], ["Teak 2100", "Teak", "#8B5E3C", 89000, 1]],
    materials3d: [["Teak", "#8B5E3C", "0.5", "0.03"], ["Walnut", "#6E4B34", "0.5", "0.03"], ["Ivory lacquer", "#EDE6DA", "0.4", "0.02"]],
  },
  {
    name: "Vera Dining Chair", slug: "vera-dining-chair", category: "chairs", room: "dining-room", type: "chair",
    short: "A light dining chair with a gently curved back.",
    description: "Vera is designed to sit quietly around a table. Upholstered seat, shaped back, and a frame finished to your chosen tone.",
    price: 12900, stock: 16, status: "in_stock", img: 7034604, img2: 18829799,
    material: "Timber frame, upholstered seat", colour: "Clay", finish: "Matte", dims: "W 470 × D 520 × H 820 mm",
    variants: [["Clay", "Clay", "#A9745B", 12900, 16], ["Ivory", "Ivory", "#EDE6DA", 12900, 9]],
    materials3d: [["Clay", "#A9745B", "0.8", "0"], ["Ivory", "#EDE6DA", "0.8", "0"]],
  },
  {
    name: "Saanjh King Bed", slug: "saanjh-king-bed", category: "beds", room: "bedroom", type: "bed",
    short: "An upholstered platform bed with a full-width headboard.",
    description: "Saanjh is a low platform bed with a generously padded headboard. Storage and dimensions can be adapted through a custom enquiry.",
    price: 92000, stock: 2, status: "in_stock", img: 15867752, img2: 11295731,
    material: "Hardwood frame, upholstered headboard", colour: "Oat", finish: "Matte", dims: "W 1930 × L 2180 × H 900 mm",
    variants: [["King · Oat", "Oat", "#CFC2AC", 92000, 2], ["King · Olive", "Olive", "#6E7355", 94500, 1], ["Queen · Oat", "Oat", "#CFC2AC", 86000, 0]],
    materials3d: [["Oat bouclé", "#CFC2AC", "0.95", "0"], ["Olive weave", "#6E7355", "0.85", "0"], ["Oak", "#B08A5A", "0.6", "0.05"]],
  },
  {
    name: "Mira Modular Wardrobe", slug: "mira-modular-wardrobe", category: "wardrobes", room: "bedroom", type: "wardrobe",
    short: "A floor-to-ceiling wardrobe with internal planning.",
    description: "Mira is a customised modular wardrobe: internals, shutters, handles and finishes are planned with you. Because every installation differs, pricing is on request.",
    price: null, pricingOnRequest: true, stock: null, status: "made_to_order", img: 12277020, img2: 12277014,
    material: "Engineered panels, hardware to specification", colour: "Warm ivory", finish: "Soft matte", dims: "Made to your wall", custom: true,
    variants: [["Made to measure", "Warm ivory", "#EDE6DA", null, null]],
    materials3d: [["Warm ivory", "#EDE6DA", "0.7", "0"], ["Smoked oak", "#5E4630", "0.6", "0.02"]],
  },
  {
    name: "Tara Sideboard", slug: "tara-sideboard", category: "storage", room: "living-room", type: "storage",
    short: "A low sideboard with push-latch shutters.",
    description: "Tara settles a living room. Interior shelves are adjustable, cable routing is planned in, and the whole unit is assembled on site.",
    price: 46500, stock: 4, status: "in_stock", img: 12277014, img2: 12277216,
    material: "Engineered panels, oak veneer, brass pulls", colour: "Warm oak", finish: "Matte lacquer", dims: "W 1600 × D 450 × H 750 mm",
    variants: [["Warm oak", "Warm oak", "#B08A5A", 46500, 4], ["Ink", "Ink", "#2A2A26", 47900, 2]],
    materials3d: [["Warm oak", "#B08A5A", "0.55", "0.03"], ["Ink", "#2A2A26", "0.5", "0.05"]],
  },
  {
    name: "Lumen Modular Kitchen", slug: "lumen-modular-kitchen", category: "modular-kitchens", room: "kitchen", type: "modular-kitchen",
    short: "A modular kitchen planned around workflow and storage.",
    description: "Lumen is a fully customised modular kitchen. Cabinetry is CNC-cut and edge-banded in our workshop and assembled on site. Pricing is quoted after measurement and layout planning.",
    price: null, pricingOnRequest: true, stock: null, status: "made_to_order", img: 7535050, img2: 7534295,
    material: "Moisture-resistant panels, hardware to specification", colour: "To select", finish: "To select", dims: "Planned to your kitchen", custom: true,
    variants: [["Project quote", "To select", "#9A7B4F", null, null]],
    materials3d: [["Ivory matte", "#EDE6DA", "0.7", "0"], ["Sage", "#77806B", "0.7", "0"], ["Brass", "#9A7B4F", "0.3", "0.85"]],
  },
  {
    name: "Dhari Handwoven Rug", slug: "dhari-handwoven-rug", category: "home-furnishing", room: "living-room", type: "furnishing",
    short: "A flat-weave rug in undyed wool tones.",
    description: "Dhari is part of our home furnishing range: a flat-weave rug in undyed wool tones, sized to the room. Demo dimensions and price shown.",
    price: 18500, stock: 6, status: "in_stock", img: 7034604, img2: 12277014,
    material: "Undyed wool", colour: "Oat", finish: "Flat weave", dims: "2400 × 1700 mm",
    variants: [["2400 × 1700", "Oat", "#CFC2AC", 18500, 6], ["3000 × 2400", "Oat", "#CFC2AC", 24900, 2]],
    materials3d: [["Oat", "#CFC2AC", "1", "0"], ["Clay", "#A9745B", "1", "0"]],
  },
  {
    name: "Hearth Media Console", slug: "hearth-media-console", category: "storage", room: "living-room", type: "storage",
    short: "A long, low console with cable-managed internals.",
    description: "Hearth is designed to disappear under a wall-mounted screen. Shutters, open bays and cable routing are planned with you.",
    price: 54000, stock: 3, status: "in_stock", img: 12277216, img2: 7534296,
    material: "Engineered panels, oak veneer", colour: "Smoked oak", finish: "Matte", dims: "W 2000 × D 420 × H 480 mm",
    variants: [["Smoked oak", "Smoked oak", "#5E4630", 54000, 3], ["Warm oak", "Warm oak", "#B08A5A", 54000, 5]],
    materials3d: [["Smoked oak", "#5E4630", "0.55", "0.02"], ["Warm oak", "#B08A5A", "0.55", "0.02"]],
  },
  {
    name: "Nest Study Desk", slug: "nest-study-desk", category: "bedroom", room: "bedroom", type: "desk",
    short: "A compact desk with a cable channel and drawer.",
    description: "Nest is a bedroom study desk with a cable channel, a shallow drawer and a softly rounded edge. Dimensions can be adjusted in the studio.",
    price: 28900, stock: 5, status: "in_stock", img: 35747326, img2: 12277200,
    material: "Engineered panels, oak veneer", colour: "Warm oak", finish: "Matte lacquer", dims: "W 1200 × D 550 × H 750 mm",
    variants: [["Warm oak", "Warm oak", "#B08A5A", 28900, 5], ["Ivory", "Ivory", "#EDE6DA", 28900, 4]],
    materials3d: [["Warm oak", "#B08A5A", "0.55", "0.02"], ["Ivory", "#EDE6DA", "0.5", "0.02"]],
  },
  {
    name: "Cove Bedside Table", slug: "cove-bedside-table", category: "bedroom", room: "bedroom", type: "storage",
    short: "A small bedside table with a single soft-close drawer.",
    description: "Cove is a compact bedside piece with a soft-close drawer and an open shelf. Made in the workshop to match your bed finish.",
    price: 15400, stock: 9, status: "in_stock", img: 12277200, img2: 12277216,
    material: "Engineered panels, oak veneer", colour: "Ivory", finish: "Matte", dims: "W 450 × D 400 × H 550 mm",
    variants: [["Ivory", "Ivory", "#EDE6DA", 15400, 9], ["Warm oak", "Warm oak", "#B08A5A", 15400, 7]],
    materials3d: [["Ivory", "#EDE6DA", "0.55", "0.02"], ["Warm oak", "#B08A5A", "0.55", "0.02"]],
  },
];

const collections = [
  ["The Slow Living Edit", "slow-living-edit", "Living and dining", "Warm neutrals for slower evenings.", [1, 4, 9, 12], 12289388],
  ["Made in the Workshop", "made-in-the-workshop", "Custom furniture", "Pieces cut, shaped and edge-banded in our Amravati workshop.", [3, 5, 8, 10], 7535050],
  ["Quiet Bedrooms", "quiet-bedrooms", "Bedroom and study", "Soft light, considered storage, unhurried mornings.", [7, 8, 13, 14], 15867752],
];

const portfolio = [
  ["DEMO · Sparta the Gym", "demo-sparta-the-gym", "Sparta the Gym", 20653888, "Demo project entry for layout purposes only. Replace with verified Crekaar project photography and copy in Admin → Portfolio."],
  ["DEMO · Living and Dining Study", "demo-living-and-dining", "Living and dining", 7195576, "Demo project entry showing a living and dining composition. Placeholder imagery and copy — not a real Crekaar project."],
  ["DEMO · Warm Modular Kitchen", "demo-warm-modular-kitchen", "Modular kitchen", 7535050, "Demo project entry for a modular kitchen layout. Replace with verified project details before launch."],
];

async function main() {
  await client.connect();
  await client.query(`TRUNCATE TABLE audit_logs, media_assets, policy_pages, site_settings, contact_messages,
    newsletter_subscribers, saved_room_designs, room_scene_objects, room_scenes, testimonials, portfolio_images,
    portfolio_projects, consultation_requests, custom_enquiry_images, custom_enquiries, reviews, coupon_redemptions,
    coupons, payments, order_items, orders, wishlist_items, wishlists, cart_items, carts, product_3d_assets,
    product_3d_materials, product_variants, product_images, collection_products, products, collections, categories,
    addresses, sessions, users RESTART IDENTITY CASCADE`);

  const adminEmail = process.env.ADMIN_EMAIL || "admin@crekaar.in";
  const adminPassword = process.env.ADMIN_PASSWORD || "Crekaar@2026";
  const customerPassword = "Customer@2026";
  const admin = await client.query(
    `INSERT INTO users (email, password_hash, name, phone, role, email_verified, is_demo)
     VALUES ($1,$2,'Crekaar Admin',$3,'admin',true,true) RETURNING id`,
    [adminEmail, hashPassword(adminPassword), "+91 80900 40088"],
  );
  const customer = await client.query(
    `INSERT INTO users (email, password_hash, name, phone, role, email_verified, is_demo)
     VALUES ('demo.customer@crekaar.in',$1,'Demo Customer','9876543210','customer',true,true) RETURNING id`,
    [hashPassword(customerPassword)],
  );
  await client.query(
    `INSERT INTO addresses (user_id, full_name, phone, email, line1, line2, city, state, pincode, type, is_default)
     VALUES ($1,'Demo Customer','9876543210','demo.customer@crekaar.in','DEMO apartment, 2nd floor','Near demo landmark','Pune','Maharashtra','411001','home',true)`,
    [customer.rows[0].id],
  );

  const categoryIds = {};
  for (let i = 0; i < categories.length; i++) {
    const [name, slug, , , img, description] = categories[i];
    const res = await client.query(
      `INSERT INTO categories (name, slug, description, image_url, sort_order, seo_title, seo_description, is_demo)
       VALUES ($1,$2,$3,$4,$5,$6,$7,true) RETURNING id`,
      [name, slug, description, IMG(img, 700, 700), i, `${name} — Crekaar`, `${name} by Crekaar. ${description}`],
    );
    categoryIds[slug] = res.rows[0].id;
  }

  const productIds = [];
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const res = await client.query(
      `INSERT INTO products (name, slug, category_id, room_type, product_type, short_description, description,
        price, compare_at_price, pricing_on_request, sku, stock_quantity, stock_status, material, colour, finish,
        dimensions, is_customisable, is_published, is_featured, is_bestseller, is_demo, seo_title, seo_description,
        is_3d_enabled, model_3d_format, model_3d_poster_url, model_3d_poly_count, sort_order, care_instructions)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,true,$19,$20,true,$21,$22,true,'procedural',$23,$24,$25,$26)
       RETURNING id`,
      [
        p.name, p.slug, categoryIds[p.category], p.room, p.type, p.short, p.description,
        p.price, p.compare ?? null, p.pricingOnRequest ?? false,
        `DEMO-${String(i + 1).padStart(3, "0")}`, p.stock, p.status,
        p.material, p.colour, p.finish, p.dims, p.custom ?? false,
        i < 8, i < 6,
        `${p.name} — Crekaar`, `${p.short} Demo catalogue entry; verify all details before launch.`,
        IMG(p.img), 18000 + i * 1500, i,
        "Wipe with a soft dry cloth. Avoid direct prolonged sunlight on upholstery and veneer.",
      ],
    );
    const id = res.rows[0].id;
    productIds.push(id);
    await client.query(
      `INSERT INTO product_images (product_id, url, alt, sort_order, is_primary) VALUES
       ($1,$2,$3,0,true), ($1,$4,$5,1,false)`,
      [id, IMG(p.img), `${p.name} — demo image`, IMG(p.img2, 1000, 1250), `${p.name} alternate view — demo image`],
    );
    for (const [name, colour, hex, price, stock] of p.variants) {
      const v = await client.query(
        `INSERT INTO product_variants (product_id, name, sku, price, stock_quantity, colour, finish, image_url)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
        [id, name, `DEMO-${String(i + 1).padStart(3, "0")}-${name.slice(0, 6).replace(/\W/g, "").toUpperCase()}`,
          price, stock, colour, p.finish, IMG(p.img)],
      );
      void v;
    }
    for (const [name, hex, roughness, metalness] of p.materials3d) {
      await client.query(
        `INSERT INTO product_3d_materials (product_id, name, colour_hex, roughness, metalness)
         VALUES ($1,$2,$3,$4,$5)`,
        [id, name, hex, roughness, metalness],
      );
    }
    await client.query(
      `INSERT INTO product_3d_assets (product_id, file_url, format, poly_count, poster_url, mobile_url, is_demo)
       VALUES ($1,'procedural-review-model','procedural',$2,$3,'procedural-lite',true)`,
      [id, 18000 + i * 1500, IMG(p.img)],
    );
  }

  for (let i = 0; i < collections.length; i++) {
    const [name, slug, tagline, description, productIndexes, cover] = collections[i];
    const res = await client.query(
      `INSERT INTO collections (name, slug, tagline, description, image_url, is_featured, sort_order, is_demo)
       VALUES ($1,$2,$3,$4,$5,true,$6,true) RETURNING id`,
      [name, slug, tagline, description, WIDE(cover), i],
    );
    for (let j = 0; j < productIndexes.length; j++) {
      await client.query(
        `INSERT INTO collection_products (collection_id, product_id, sort_order) VALUES ($1,$2,$3)`,
        [res.rows[0].id, productIds[productIndexes[j] - 1], j],
      );
    }
  }

  const projectIds = [];
  for (let i = 0; i < portfolio.length; i++) {
    const [title, slug, category, img, description] = portfolio[i];
    const res = await client.query(
      `INSERT INTO portfolio_projects (title, slug, category, description, cover_image_url, sort_order, is_published, is_demo, seo_title, seo_description)
       VALUES ($1,$2,$3,$4,$5,$6,true,true,$1,'Demo portfolio entry — replace before launch.') RETURNING id`,
      [title, slug, category, description, WIDE(img), i],
    );
    projectIds.push(res.rows[0].id);
    await client.query(
      `INSERT INTO portfolio_images (project_id, url, alt, sort_order) VALUES
       ($1,$2,$3,0), ($1,$4,$5,1)`,
      [res.rows[0].id, WIDE(img), `${title} demo cover image`, WIDE(img === 20653888 ? 20653888 : 27729373), `${title} demo gallery image`],
    );
  }

  await client.query(
    `INSERT INTO testimonials (author_name, source, rating, quote, is_verified, is_published, is_demo, sort_order) VALUES
     ('DEMO testimonial','demo',5,'Demo testimonial copy. Replace with a verified review excerpt before publishing.',false,true,true,0),
     ('DEMO testimonial','demo',5,'Second demo testimonial. Not a real customer statement.',false,true,true,1)`,
  );

  const scene = await client.query(
    `INSERT INTO room_scenes (name, room_type, image_url, is_demo) VALUES ('DEMO · Living Room Scene','living-room',$1,true) RETURNING id`,
    [WIDE(12289388)],
  );
  const sceneProducts = [
    { slugIndex: 0, name: "Aster Lounge Sofa", x: 50, y: 68, scale: 1 },
    { slugIndex: 3, name: "Fold Coffee Table", x: 50, y: 82, scale: 0.8 },
    { slugIndex: 2, name: "Kaya Accent Chair", x: 78, y: 74, scale: 0.7 },
  ];
  for (let i = 0; i < sceneProducts.length; i++) {
    const obj = sceneProducts[i];
    await client.query(
      `INSERT INTO room_scene_objects (scene_id, product_id, name, x, y, rotation, scale, finish_colour, sort_order)
       VALUES ($1,$2,$3,$4,$5,0,$6,'#C9B79A',$7)`,
      [scene.rows[0].id, productIds[obj.slugIndex], obj.name, obj.x, obj.y, obj.scale, i],
    );
  }

  const settings = [
    ["brand_name", "Crekaar", "Brand name", "brand"],
    ["brand_legal", "Crekaar Interiors & Architects", "Brand descriptor", "brand"],
    ["brand_tagline", "Architecture, interiors and custom furniture — made in our own workshop.", "Tagline", "brand"],
    ["phone_display", "+91 80900 40088", "Phone (display)", "contact"],
    ["whatsapp_number", process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "91809004088", "WhatsApp number (digits only)", "contact"],
    ["amravati_address", "D16, Old Badnera bypass, MIDC Rd, MIDC, Amravati, Maharashtra 444606", "Amravati address", "contact"],
    ["pune_presence", "Pune, Maharashtra — main office", "Pune presence", "contact"],
    ["working_hours", "Monday closed · Tuesday–Sunday, 10:00 AM – 8:00 PM", "Working hours", "contact"],
    ["announcement", "Amravati · Pune · Custom furniture made in our own workshop", "Announcement bar", "content"],
    ["google_rating", "4.7", "Google rating", "credibility"],
    ["google_review_count", "80", "Google review count", "credibility"],
    ["projects_completed", "310", "Projects completed", "credibility"],
    ["demo_mode", "true", "Demo catalogue mode", "commerce"],
    ["currency", "INR", "Currency", "commerce"],
    ["guest_checkout_enabled", "true", "Allow guest checkout", "commerce"],
    ["cod_enabled", "true", "Enable Cash on Delivery / Enquiry fallback", "commerce"],
    ["coupons_enabled", "false", "Enable coupons", "commerce"],
    ["shipping_flat_amount", "", "Flat shipping amount (blank = awaiting configuration)", "commerce"],
    ["free_shipping_threshold", "", "Free shipping threshold (blank = not configured)", "commerce"],
    ["tax_percent", "", "GST percent (blank = not configured)", "commerce"],
    ["delivery_estimate_text", "", "Delivery estimate text (blank = not promised)", "commerce"],
    ["serviceable_pincodes", "", "Serviceable pincodes, comma separated (blank = all)", "commerce"],
    ["maintenance_mode", "false", "Maintenance mode", "system"],
    ["newsletter_provider", "", "Newsletter provider (blank = awaiting configuration)", "integrations"],
    ["notification_email", "", "Admin notification email (blank = awaiting configuration)", "integrations"],
    ["founder_one", "Nikita Jain — Founder · Principal architect", "Founder", "brand"],
    ["founder_two", "Akshay Jadhao — Founder", "Founder", "brand"],
  ];
  for (const [key, value, label, group] of settings) {
    await client.query(
      `INSERT INTO site_settings (key, value, label, "group") VALUES ($1,$2,$3,$4)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, label = EXCLUDED.label, "group" = EXCLUDED."group"`,
      [key, value, label, group],
    );
  }

  const policies = [
    ["shipping-policy", "Shipping Policy", "TEMPLATE — AWAITING BUSINESS CONFIGURATION.\nThis page is a placeholder template. Crekaar has not supplied verified shipping rates, delivery windows, or serviceable pincode lists for online ready-to-order furniture.\n\nWhat to configure in Admin:\n- Shipping zones and flat rates or free-shipping thresholds.\n- Serviceable pincodes.\n- Delivery and installation copy that the business has approved.\n\nUntil these are configured, checkout shows shipping as \"calculated on confirmation\" and does not promise a delivery date."],
    ["returns-cancellation-policy", "Returns & Cancellation Policy", "TEMPLATE — AWAITING BUSINESS CONFIGURATION.\nCrekaar has not supplied verified return, exchange, cancellation or refund terms for online orders.\n\nReplace this template in Admin → Content with approved policy text before launch. Custom-made and made-to-measure pieces usually require separate terms; do not publish a window or condition that the business has not approved."],
    ["privacy-policy", "Privacy Policy", "TEMPLATE — AWAITING BUSINESS CONFIGURATION.\nThis platform stores account details, order information, custom enquiry details, uploaded reference images and consultation requests to operate the service.\n\nBefore launch, add the business's approved privacy contact, data retention periods, third-party processors and grievance officer details. Uploaded enquiry images are stored privately and are only accessible to authenticated Crekaar staff."],
    ["terms-and-conditions", "Terms and Conditions", "TEMPLATE — AWAITING BUSINESS CONFIGURATION.\nPlaceholder terms. Custom furniture and interior project pricing is quoted individually; ready-to-order product prices shown in demo mode are placeholders.\n\nReplace this template with approved legal terms before launch."],
  ];
  for (const [slug, title, content] of policies) {
    await client.query(
      `INSERT INTO policy_pages (slug, title, content, is_template) VALUES ($1,$2,$3,true)`,
      [slug, title, content],
    );
  }

  await client.query(
    `INSERT INTO coupons (code, type, value, min_order_value, max_uses, is_active, is_demo) VALUES
     ('DEMO10','percent',10,50000,50,false,true)`,
  );

  console.log("Seed complete.");
  console.log(`Admin: ${adminEmail} / ${adminPassword} (DEMO credentials — change before launch)`);
  console.log(`Customer: demo.customer@crekaar.in / ${customerPassword} (DEMO)`);
  console.log(`Categories: ${categories.length}, Products: ${products.length}, Collections: ${collections.length}, Portfolio: ${portfolio.length}`);
  await client.end();
}

main().catch(async (err) => {
  console.error(err);
  await client.end().catch(() => {});
  process.exit(1);
});
