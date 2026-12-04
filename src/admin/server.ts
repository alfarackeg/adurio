import "server-only";
import { audit, requireAdmin, type AdminSession, type Role } from "@/lib/auth";
import { refreshSite } from "@/lib/cache";
import type { ActionResult } from "./types";

/**
 * Wraps a server action: checks the session/role, runs it, refreshes the public site,
 * writes the audit log and turns unexpected errors into a friendly message.
 */
export async function adminMutation(
  opts: { role?: Role; action: string; entity: string },
  run: (admin: AdminSession) => Promise<{ id?: string; summary?: string; message?: string } | ActionResult | void>,
): Promise<ActionResult> {
  const admin = await requireAdmin({ role: opts.role });
  try {
    const r = (await run(admin)) ?? {};
    if ("ok" in r && r.ok === false) return r as ActionResult;
    const { id = "", summary = "", message } = r as { id?: string; summary?: string; message?: string };
    refreshSite();
    await audit(admin, opts.action, opts.entity, id, summary);
    return { ok: true, message: message ?? "Saved.", id };
  } catch (e) {
    const err = e as Error & { digest?: string; code?: string };
    if (err.digest?.startsWith("NEXT_REDIRECT")) throw e;
    console.error(`[admin:${opts.entity}:${opts.action}]`, err);
    if (err.code === "P2002") return { ok: false, message: "That slug is already used in this line." };
    return { ok: false, message: "Something went wrong." };
  }
}
