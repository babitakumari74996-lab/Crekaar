import "server-only";
import { unstable_cache } from "next/cache";
import { and, asc, desc, eq, gte, ilike, inArray, isNotNull, lte, ne, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { mockCategories, mockCollections, mockPortfolio, mockProducts, mockTestimonials } from "./mock-data";

export type CardImage = { url: string; alt: string };
export type CardVariant = { id: number; name: string; colour: string | null; price: string | null; stockQuantity: number | null; imageUrl: string | null };

export type ProductCardData = {
  id: number;
  name: string;
  slug: string;
  shortDescription: string | null;
  price: string | null;
  compareAtPrice: string | null;
  pricingOnRequest: boolean;
  stockQuantity: number | null;
  stockStatus: string;
  isDemo: boolean;
  isCustomisable: boolean;
  isBestseller: boolean;
  material: string | null;
  colour: string | null;
  roomType: string | null;
  productType: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  images: CardImage[];
  variants: CardVariant[];
};

export type CatalogueParams = {
  q?: string;
  category?: string;
  room?: string;
  type?: string;
  material?: string;
  colour?: string;
  availability?: string;
  minPrice?: number;
  maxPrice?: number;
  collection?: string;
  customisable?: boolean;
  sort?: string;
  page?: number;
  pageSize?: number;
  includeDemo: boolean;
  bestsellersOnly?: boolean;
};

export type CatalogueResult = {
  items: ProductCardData[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

const cardColumns = {
  id: t.products.id,
  name: t.products.name,
  slug: t.products.slug,
  shortDescription: t.products.shortDescription,
  price: t.products.price,
  compareAtPrice: t.products.compareAtPrice,
  pricingOnRequest: t.products.pricingOnRequest,
  stockQuantity: t.products.stockQuantity,
  stockStatus: t.products.stockStatus,
  isDemo: t.products.isDemo,
  isCustomisable: t.products.isCustomisable,
  isBestseller: t.products.isBestseller,
  material: t.products.material,
  colour: t.products.colour,
  roomType: t.products.roomType,
  productType: t.products.productType,
  categoryName: t.categories.name,
  categorySlug: t.categories.slug,
};

async function attachImagesAndVariants(rows: Omit<ProductCardData, "images" | "variants">[]): Promise<ProductCardData[]> {
  const ids = rows.map((r) => r.id);
  if (!ids.length) return [];
  try {
    const [images, variants] = await Promise.all([
      db.select().from(t.productImages).where(inArray(t.productImages.productId, ids)).orderBy(asc(t.productImages.sortOrder)),
      db.select().from(t.productVariants).where(inArray(t.productVariants.productId, ids)).orderBy(asc(t.productVariants.id)),
    ]);
    return rows.map((row) => ({
      ...row,
      images: images.filter((i: { productId: number; url: string; alt: string }) => i.productId === row.id).map((i: { url: string; alt: string }) => ({ url: i.url, alt: i.alt })),
      variants: variants
        .filter((v: { productId: number; isActive: boolean; id: number; name: string | null; colour: string | null; price: string | null; stockQuantity: number | null; imageUrl: string | null }) => v.productId === row.id && v.isActive)
        .map((v: { id: number; name: string | null; colour: string | null; price: string | null; stockQuantity: number | null; imageUrl: string | null }) => ({ id: v.id, name: v.name ?? "", colour: v.colour, price: v.price, stockQuantity: v.stockQuantity, imageUrl: v.imageUrl })),
    }));
  } catch {
    return rows.map((row) => ({ ...row, images: [], variants: [] }));
  }
}

function isDbError(e: any) {
  const cause = e?.cause ?? e;
  return cause?.code === "ECONNREFUSED" || cause?.code === "ENOTFOUND" || cause?.code === "ETIMEDOUT" ||
    cause?.message?.includes("Database connection failed") || cause?.message?.includes("Database not configured");
}

async function safeQuery<T>(queryFn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await queryFn();
  } catch (e) {
    if (isDbError(e)) {
      return fallback;
    }
    throw e;
  }
}

async function safeQueryWithMock<T>(queryFn: () => Promise<T>, mockData: T | (() => T)): Promise<T> {
  try {
    return await queryFn();
  } catch (e) {
    if (isDbError(e)) {
      return typeof mockData === "function" ? (mockData as () => T)() : mockData;
    }
    throw e;
  }
}

export async function getCatalogue(params: CatalogueParams): Promise<CatalogueResult> {
  const mockResult = { items: mockProducts, total: mockProducts.length, page: 1, pageSize: 12, pageCount: 1 };
  return safeQueryWithMock(async () => {
    const page = Math.max(1, params.page ?? 1);
    const pageSize = [12, 24, 48].includes(params.pageSize ?? 12) ? (params.pageSize as number) : 12;
    const conditions: SQL[] = [eq(t.products.isPublished, true)];
    if (!params.includeDemo) conditions.push(eq(t.products.isDemo, false));
    if (params.category) conditions.push(eq(t.categories.slug, params.category));
    if (params.room) conditions.push(eq(t.products.roomType, params.room));
    if (params.type) conditions.push(eq(t.products.productType, params.type));
    if (params.material) conditions.push(eq(t.products.material, params.material));
    if (params.colour) conditions.push(eq(t.products.colour, params.colour));
    if (params.customisable) conditions.push(eq(t.products.isCustomisable, true));
    if (params.bestsellersOnly) conditions.push(eq(t.products.isBestseller, true));
    if (params.q) {
      const term = `%${params.q.slice(0, 80)}%`;
      const search = or(
        ilike(t.products.name, term),
        ilike(t.products.shortDescription, term),
        ilike(t.products.material, term),
        ilike(t.products.colour, term),
        ilike(t.products.roomType, term),
        ilike(t.products.productType, term),
        ilike(t.categories.name, term),
      );
      if (search) conditions.push(search);
    }
    if (params.availability === "in_stock") conditions.push(eq(t.products.stockStatus, "in_stock"));
    if (params.availability === "made_to_order") conditions.push(eq(t.products.stockStatus, "made_to_order"));
    if (params.availability === "pricing_on_request") conditions.push(eq(t.products.pricingOnRequest, true));
    if (params.minPrice != null && Number.isFinite(params.minPrice)) conditions.push(gte(t.products.price, String(params.minPrice)));
    if (params.maxPrice != null && Number.isFinite(params.maxPrice)) conditions.push(lte(t.products.price, String(params.maxPrice)));
    if (params.collection) {
      const collectionIds = db
        .select({ id: t.collectionProducts.productId })
        .from(t.collectionProducts)
        .innerJoin(t.collections, eq(t.collections.id, t.collectionProducts.collectionId))
        .where(eq(t.collections.slug, params.collection));
      conditions.push(inArray(t.products.id, collectionIds));
    }

    const where = and(...conditions);
    let orderBy;
    switch (params.sort) {
      case "newest":
        orderBy = [desc(t.products.createdAt)];
        break;
      case "price-asc":
        orderBy = [asc(t.products.price)];
        break;
      case "price-desc":
        orderBy = [desc(t.products.price)];
        break;
      case "name-asc":
        orderBy = [asc(t.products.name)];
        break;
      default:
        orderBy = [desc(t.products.isFeatured), asc(t.products.sortOrder), desc(t.products.createdAt)];
    }

    const [rows, countRows] = await Promise.all([
      db
        .select(cardColumns)
        .from(t.products)
        .leftJoin(t.categories, eq(t.categories.id, t.products.categoryId))
        .where(where)
        .orderBy(...orderBy)
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(t.products)
        .leftJoin(t.categories, eq(t.categories.id, t.products.categoryId))
        .where(where),
    ]);

    const total = countRows[0]?.count ?? 0;
    return {
      items: await attachImagesAndVariants(rows),
      total,
      page,
      pageSize,
      pageCount: Math.max(1, Math.ceil(total / pageSize)),
    };
  }, mockResult);
}

export async function getCatalogueFacets(includeDemo: boolean) {
  return safeQueryWithMock(async () => {
    const conditions: SQL[] = [eq(t.products.isPublished, true)];
    if (!includeDemo) conditions.push(eq(t.products.isDemo, false));
    const rows = await db
      .select({ material: t.products.material, colour: t.products.colour, roomType: t.products.roomType, productType: t.products.productType })
      .from(t.products)
      .where(and(...conditions));
    const unique = (key: "material" | "colour" | "roomType" | "productType") =>
      Array.from(new Set(rows.map((r: { material: string | null; colour: string | null; roomType: string | null; productType: string | null }) => r[key]).filter((v: string | null): v is string => Boolean(v)))).sort();
    return { materials: unique("material"), colours: unique("colour"), rooms: unique("roomType"), types: unique("productType") };
  }, { materials: [] as string[], colours: [] as string[], rooms: [] as string[], types: [] as string[] });
}

// Cached function for homepage bestsellers
export const getBestsellers = unstable_cache(
  async (includeDemo: boolean) => {
    return getCatalogue({ bestsellersOnly: true, pageSize: 8, includeDemo, sort: "featured" });
  },
  ["bestsellers"],
  { revalidate: 60, tags: ["products"] }
);

export async function getProductBySlug(slug: string, includeDemo: boolean) {
  return safeQueryWithMock(async () => {
    const conditions: SQL[] = [eq(t.products.slug, slug), eq(t.products.isPublished, true)];
    if (!includeDemo) conditions.push(eq(t.products.isDemo, false));
    const rows = await db
      .select({ product: t.products, categoryName: t.categories.name, categorySlug: t.categories.slug })
      .from(t.products)
      .leftJoin(t.categories, eq(t.categories.id, t.products.categoryId))
      .where(and(...conditions))
      .limit(1);
    const row = rows[0];
    if (!row) return null;
    const [images, variants, materials3d, reviews] = await Promise.all([
      db.select().from(t.productImages).where(eq(t.productImages.productId, row.product.id)).orderBy(asc(t.productImages.sortOrder)),
      db.select().from(t.productVariants).where(eq(t.productVariants.productId, row.product.id)).orderBy(asc(t.productVariants.id)),
      db.select().from(t.product3dMaterials).where(eq(t.product3dMaterials.productId, row.product.id)).orderBy(asc(t.product3dMaterials.id)),
      db
        .select()
        .from(t.reviews)
        .where(and(eq(t.reviews.productId, row.product.id), eq(t.reviews.isPublished, true)))
        .orderBy(desc(t.reviews.createdAt)),
    ]);
    const publishedReviews = reviews.filter((r: { isDemo: boolean; rating: number }) => includeDemo || !r.isDemo);
    const ratingAvg = publishedReviews.length
      ? publishedReviews.reduce((sum: number, r: { rating: number }) => sum + r.rating, 0) / publishedReviews.length
      : null;
    return {
      ...row.product,
      categoryName: row.categoryName,
      categorySlug: row.categorySlug,
      images,
      variants: variants.filter((v: { isActive: boolean }) => v.isActive),
      materials3d,
      reviews: publishedReviews,
      ratingAvg,
    };
  }, mockProducts.find(p => p.slug === slug) ?? null);
}

export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>;

export async function getRelatedProducts(product: { id: number; categoryId: number | null; roomType: string | null }, includeDemo: boolean, limit = 4) {
  return safeQueryWithMock(async () => {
    const conditions: SQL[] = [eq(t.products.isPublished, true), ne(t.products.id, product.id)];
    if (!includeDemo) conditions.push(eq(t.products.isDemo, false));
    if (product.categoryId) conditions.push(eq(t.products.categoryId, product.categoryId));
    const rows = await db
      .select(cardColumns)
      .from(t.products)
      .leftJoin(t.categories, eq(t.categories.id, t.products.categoryId))
      .where(and(...conditions))
      .orderBy(asc(t.products.sortOrder))
      .limit(limit);
    return attachImagesAndVariants(rows);
  }, mockProducts.filter(p => p.id !== product.id).slice(0, limit));
}

export const getCategories = unstable_cache(
  async () => {
    return safeQueryWithMock(async () => {
      return db.select().from(t.categories).where(eq(t.categories.isEnabled, true)).orderBy(asc(t.categories.sortOrder));
    }, mockCategories);
  },
  ["categories"],
  { revalidate: 60, tags: ["categories"] }
);

export async function getCategoryBySlug(slug: string) {
  return safeQueryWithMock(async () => {
    const rows = await db.select().from(t.categories).where(eq(t.categories.slug, slug)).limit(1);
    return rows[0] ?? null;
  }, mockCategories.find(c => c.slug === slug) ?? null);
}

export const getCollections = unstable_cache(
  async (onlyFeatured = false) => {
    return safeQueryWithMock(async () => {
      const conditions: SQL[] = [eq(t.collections.isPublished, true)];
      if (onlyFeatured) conditions.push(eq(t.collections.isFeatured, true));
      return db.select().from(t.collections).where(and(...conditions)).orderBy(asc(t.collections.sortOrder));
    }, onlyFeatured ? mockCollections.filter(c => c.isFeatured) : mockCollections);
  },
  ["collections"],
  { revalidate: 60, tags: ["collections"] }
);

export async function getCollectionBySlug(slug: string) {
  return safeQueryWithMock(async () => {
    const rows = await db.select().from(t.collections).where(eq(t.collections.slug, slug)).limit(1);
    return rows[0] ?? null;
  }, mockCollections.find(c => c.slug === slug) ?? null);
}

export const getPortfolioProjects = unstable_cache(
  async (category?: string, includeDemo = true) => {
    return safeQueryWithMock(async () => {
      const conditions: SQL[] = [eq(t.portfolioProjects.isPublished, true)];
      if (category) conditions.push(eq(t.portfolioProjects.category, category));
      if (!includeDemo) conditions.push(eq(t.portfolioProjects.isDemo, false));
      return db.select().from(t.portfolioProjects).where(and(...conditions)).orderBy(asc(t.portfolioProjects.sortOrder));
    }, mockPortfolio);
  },
  ["portfolio-projects"],
  { revalidate: 60, tags: ["portfolio"] }
);

export async function getPortfolioProject(slug: string) {
  return safeQueryWithMock(async () => {
    const rows = await db.select().from(t.portfolioProjects).where(eq(t.portfolioProjects.slug, slug)).limit(1);
    const project = rows[0];
    if (!project) return null;
    const images = await db.select().from(t.portfolioImages).where(eq(t.portfolioImages.projectId, project.id)).orderBy(asc(t.portfolioImages.sortOrder));
    const related = await db
      .select()
      .from(t.portfolioProjects)
      .where(and(eq(t.portfolioProjects.isPublished, true), ne(t.portfolioProjects.id, project.id)))
      .limit(3);
    return { ...project, images, related };
  }, mockPortfolio.find(p => p.slug === slug) ?? null);
}

export const getTestimonials = unstable_cache(
  async (includeDemo: boolean) => {
    return safeQueryWithMock(async () => {
      const conditions: SQL[] = [eq(t.testimonials.isPublished, true)];
      if (!includeDemo) conditions.push(eq(t.testimonials.isDemo, false));
      return db.select().from(t.testimonials).where(and(...conditions)).orderBy(asc(t.testimonials.sortOrder));
    }, mockTestimonials);
  },
  ["testimonials"],
  { revalidate: 60, tags: ["testimonials"] }
);

export async function getPolicies() {
  return safeQueryWithMock(async () => {
    return db.select().from(t.policyPages);
  }, []);
}

export async function getPolicy(slug: string) {
  return safeQueryWithMock(async () => {
    const rows = await db.select().from(t.policyPages).where(eq(t.policyPages.slug, slug)).limit(1);
    return rows[0] ?? null;
  }, null);
}

export async function getRoomScenes(includeDemo: boolean) {
  return safeQueryWithMock(async () => {
    const conditions: SQL[] = [eq(t.roomScenes.isPublished, true)];
    if (!includeDemo) conditions.push(eq(t.roomScenes.isDemo, false));
    const scenes = await db.select().from(t.roomScenes).where(and(...conditions)).orderBy(asc(t.roomScenes.id));
    const objects = scenes.length
      ? await db.select().from(t.roomSceneObjects).where(inArray(t.roomSceneObjects.sceneId, scenes.map((s: { id: number }) => s.id))).orderBy(asc(t.roomSceneObjects.sortOrder))
      : [];
    return scenes.map((scene: { id: number }) => ({ ...scene, objects: objects.filter((o: { sceneId: number }) => o.sceneId === scene.id) }));
  }, [] as { id: number; objects: unknown[] }[]);
}

export async function searchProducts(q: string, includeDemo: boolean, limit = 6) {
  return safeQueryWithMock(async () => {
    const conditions: SQL[] = [eq(t.products.isPublished, true)];
    if (!includeDemo) conditions.push(eq(t.products.isDemo, false));
    if (q) conditions.push(ilike(t.products.name, `%${q.slice(0, 60)}%`));
    return db
      .select({
        id: t.products.id,
        name: t.products.name,
        slug: t.products.slug,
        price: t.products.price,
        pricingOnRequest: t.products.pricingOnRequest,
        isDemo: t.products.isDemo,
        image: sql<string | null>`(select url from product_images pi where pi.product_id = ${t.products.id} order by pi.sort_order limit 1)`,
      })
      .from(t.products)
      .where(
        q
          ? and(...conditions)
          : and(...conditions, isNotNull(t.products.id)),
      )
      .orderBy(desc(t.products.isFeatured), asc(t.products.sortOrder))
      .limit(limit);
  }, mockProducts.slice(0, limit));
}