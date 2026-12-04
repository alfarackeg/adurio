"use server";

import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { adminMutation } from "@/admin/server";
import type { ActionResult } from "@/admin/types";
import { str } from "@/admin/form";

export async function addAdminAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return adminMutation({ role: "OWNER", action: "create", entity: "admin" }, async () => {
    const email = str(fd, "email", 200).toLowerCase();
    const password = str(fd, "password", 200);
    const role = str(fd, "role") === "OWNER" ? "OWNER" : "EDITOR";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "Please check the highlighted fields." };
    if (password.length < 10) return { ok: false, message: "At least 10 characters." };
    if (await db.adminUser.findUnique({ where: { email } })) return { ok: false, message: "That email is already an admin." };
    const a = await db.adminUser.create({ data: { email, name: str(fd, "name", 100), role, mustChangePassword: true, passwordHash: await hashPassword(password) } });
    return { id: a.id, summary: `${email} (${role})` };
  });
}

export async function updateAdminAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return adminMutation({ role: "OWNER", action: "update", entity: "admin" }, async (me) => {
    const id = str(fd, "id");
    const op = str(fd, "op");
    const target = await db.adminUser.findUniqueOrThrow({ where: { id } });
    if (id === me.id && op !== "reset") return { ok: false, message: "You can't change your own role or deactivate yourself." };
    const ownersLeft = async () => db.adminUser.count({ where: { role: "OWNER", active: true, id: { not: id } } });
    if (op === "role") {
      const role = target.role === "OWNER" ? "EDITOR" : "OWNER";
      if (role === "EDITOR" && (await ownersLeft()) === 0) return { ok: false, message: "There must be at least one active owner." };
      await db.adminUser.update({ where: { id }, data: { role } });
      return { id, summary: `${target.email} → ${role}` };
    }
    if (op === "active") {
      if (target.active && target.role === "OWNER" && (await ownersLeft()) === 0) return { ok: false, message: "There must be at least one active owner." };
      await db.adminUser.update({ where: { id }, data: { active: !target.active } });
      return { id, summary: `${target.email} active=${!target.active}` };
    }
    if (op === "reset") {
      const password = str(fd, "password", 200);
      if (password.length < 10) return { ok: false, message: "At least 10 characters." };
      await db.adminUser.update({ where: { id }, data: { passwordHash: await hashPassword(password), mustChangePassword: true, passwordChangedAt: new Date() } });
      return { id, summary: `${target.email} password reset` };
    }
    return { ok: false };
  });
}
