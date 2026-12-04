"use client";

import { useRouter } from "next/navigation";
import { ConfirmAction } from "@/admin/ui";
import { deleteSubscriberAction } from "@/app/admin/_actions/subscribers";

export function DeleteSubscriber({ id }: { id: string }) {
  const router = useRouter();
  return <ConfirmAction action={async (p, fd) => { const r = await deleteSubscriberAction(p, fd); if (r.ok) router.refresh(); return r; }} fields={{ id }} label="Delete" />;
}
