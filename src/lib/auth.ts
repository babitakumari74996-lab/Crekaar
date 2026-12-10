import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, sessions, users } from "@/db/schema";

const COOKIE_NAME = "crekaar_session";
const SESSION_DAYS = 7;

export type SessionUser = {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  role: string;
};

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${key}`;
}

export function verifyPassword(password: string, stored: string) {
  const [scheme, salt, key] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !key) return false;
  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(key, "hex");
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function safeDbQuery<T>(queryFn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await queryFn();
  } catch {
    return fallback;
  }
}

export async function createSession(userId: number) {
  return safeDbQuery(async () => {
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
    await db.insert(sessions).values({ id: tokenHash(token), userId, expiresAt });
    const jar = await cookies();
    jar.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: expiresAt,
    });
    return token;
  }, "");
}

export async function destroySession() {
  return safeDbQuery(async () => {
    const jar = await cookies();
    const token = jar.get(COOKIE_NAME)?.value;
    if (token) await db.delete(sessions).where(eq(sessions.id, tokenHash(token)));
    jar.delete(COOKIE_NAME);
  }, undefined);
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  return safeDbQuery(async () => {
    const jar = await cookies();
    const token = jar.get(COOKIE_NAME)?.value;
    if (!token) return null;
    const rows = await db
      .select({ id: users.id, email: users.email, name: users.name, phone: users.phone, role: users.role })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.id, tokenHash(token)), gt(sessions.expiresAt, new Date())))
      .limit(1);
    return rows[0] ?? null;
  }, null);
});

export const ADMIN_ROLES = ["admin", "manager", "staff"];

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) return null;
  return user;
}

export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user) return null;
  if (!ADMIN_ROLES.includes(user.role)) return null;
  return user;
}

export async function writeAudit(input: {
  actorId?: number | null;
  actorEmail?: string | null;
  action: string;
  entity: string;
  entityId?: string | number | null;
  details?: unknown;
}) {
  return safeDbQuery(async () => {
    await db.insert(auditLogs).values({
      actorId: input.actorId ?? null,
      actorEmail: input.actorEmail ?? null,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId != null ? String(input.entityId) : null,
      details: (input.details ?? null) as Record<string, unknown> | null,
    });
  }, undefined);
}

export function safeReturnPath(input: string | null | undefined, fallback = "/account") {
  if (!input || !input.startsWith("/") || input.startsWith("//")) return fallback;
  return input;
}