import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cache } from "react";
import { db } from "./db";

export const SESSION_COOKIE = "adurio_admin";
const SESSION_DAYS = 7;
export type Role = "OWNER" | "EDITOR";
export type AdminSession = { id: string; email: string; name: string; role: Role; mustChangePassword: boolean };

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set (at least 32 characters).");
  return new TextEncoder().encode(s);
}

export const hashPassword = (pw: string) => bcrypt.hash(pw, 12);
export const verifyPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

export async function createSession(adminId: string) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(adminId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Current admin (or null). Cached per request. */
export const getSession = cache(async (): Promise<AdminSession | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    const admin = await db.adminUser.findUnique({ where: { id: payload.sub } });
    if (!admin || !admin.active) return null;
    // Sessions issued before a password change are rejected.
    if (payload.iat && admin.passwordChangedAt && payload.iat * 1000 < admin.passwordChangedAt.getTime() - 1000) return null;
    return { id: admin.id, email: admin.email, name: admin.name, role: admin.role, mustChangePassword: admin.mustChangePassword };
  } catch {
    return null;
  }
});

/** Use at the top of every admin page and server action. */
export async function requireAdmin(opts: { role?: Role; allowPasswordChange?: boolean } = {}): Promise<AdminSession> {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  if (s.mustChangePassword && !opts.allowPasswordChange) redirect("/admin/account?force=1");
  if (opts.role === "OWNER" && s.role !== "OWNER") redirect("/admin?denied=1");
  return s;
}

/** Creates the owner account from env vars when the admin table is empty (first deploy). */
export async function ensureOwner() {
  if ((await db.adminUser.count()) > 0) return;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  await db.adminUser.create({ data: { email, name: "Owner", role: "OWNER", mustChangePassword: true, passwordHash: await hashPassword(password) } });
}

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim();
}

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;

/** True after 5 failed logins for an email, or 10 from one IP, in the last 15 minutes. */
export async function isRateLimited(email: string, ip: string) {
  const since = new Date(Date.now() - WINDOW_MS);
  const count = (key: string) => db.loginAttempt.count({ where: { success: false, createdAt: { gte: since }, key } });
  const [byEmail, byIp] = await Promise.all([count(`email:${email}`), count(`ip:${ip}`)]);
  return byEmail >= MAX_FAILS || byIp >= MAX_FAILS * 2;
}

export async function recordAttempt(email: string, ip: string, success: boolean) {
  await db.loginAttempt.createMany({ data: [{ key: `ip:${ip}`, success }, { key: `email:${email}`, success }] });
}

export async function audit(admin: AdminSession, action: string, entity: string, entityId = "", summary = "") {
  try {
    await db.auditLog.create({ data: { adminId: admin.id, adminEmail: admin.email, action, entity, entityId, summary: summary.slice(0, 500) } });
  } catch (e) {
    console.warn("[audit]", (e as Error).message);
  }
}
