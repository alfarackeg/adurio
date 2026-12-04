"use server";

import { db } from "@/lib/db";
import { adminMutation } from "@/admin/server";
import type { ActionResult } from "@/admin/types";
import { str } from "@/admin/form";

export async function deleteSubscriberAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return adminMutation({ action: "delete", entity: "subscriber" }, async () => {
    const id = str(fd, "id");
    await db.subscriber.delete({ where: { id } });
    return { id, message: "Deleted." };
  });
}
