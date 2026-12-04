"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  audit, clientIp, createSession, destroySession, ensureOwner, getSession, hashPassword, isRateLimited, recordAttempt, verifyPassword,
} from "@/lib/auth";
import { ADMIN_LANG_COOKIE } from "@/admin/i18n";
import type { ActionResult } from "@/admin/types";
import { str } from "@/admin/form";

export async function loginAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const email = str(fd, "email", 200).toLowerCase();
  const password = str(fd, "password", 200);
  const ip = await clientIp();
  await ensureOwner();
  if (await isRateLimited(email, ip)) return { ok: false, message: "Too many attempts. Try again in 15 minutes." };
  const admin = email ? await db.adminUser.findUnique({ where: { email } }) : null;
  // Always run bcrypt to keep timing similar whether or not the email exists.
  const valid = await verifyPassword(password, admin?.passwordHash ?? "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinva");
  if (!admin || !admin.active || !valid) {
    await recordAttempt(email, ip, false);
    return { ok: false, message: "Wrong email or password." };
  }
  await recordAttempt(email, ip, true);
  await db.adminUser.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });
  await createSession(admin.id);
  await audit({ id: admin.id, email: admin.email, name: admin.name, role: admin.role, mustChangePassword: admin.mustChangePassword }, "login", "admin", admin.id);
  redirect(admin.mustChangePassword ? "/admin/account?force=1" : "/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

export async function setAdminLangAction(fd: FormData) {
  const lang = fd.get("lang") === "en" ? "en" : "ar";
  (await cookies()).set(ADMIN_LANG_COOKIE, lang, { path: "/", maxAge: 365 * 86400, sameSite: "lax" });
}

export async function changePasswordAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  const current = str(fd, "current", 200);
  const next = str(fd, "next", 200);
  const confirm = str(fd, "confirm", 200);
  const name = str(fd, "name", 100);
  if (next.length < 10) return { ok: false, message: "At least 10 characters." };
  if (next !== confirm) return { ok: false, message: "Passwords don't match." };
  const admin = await db.adminUser.findUniqueOrThrow({ where: { id: s.id } });
  if (!(await verifyPassword(current, admin.passwordHash))) return { ok: false, message: "Current password is wrong." };
  await db.adminUser.update({
    where: { id: s.id },
    data: { passwordHash: await hashPassword(next), mustChangePassword: false, passwordChangedAt: new Date(), ...(name ? { name } : {}) },
  });
  await createSession(s.id);
  await audit(s, "change-password", "admin", s.id);
  return { ok: true, message: "Password changed." };
}
