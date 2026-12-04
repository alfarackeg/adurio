"use client";

import { useRouter } from "next/navigation";
import { ActionForm, ConfirmAction, Select, TextArea } from "@/admin/ui";
import { STATUS_OPTIONS } from "./status";
import { deleteInboxAction, updateInboxAction } from "@/app/admin/_actions/inbox";


export function InboxItemForm({ type, id, status, adminNotes, canDelete }: { type: string; id: string; status: string; adminNotes: string; canDelete: boolean }) {
  const router = useRouter();
  return (
    <div className="space-y-3">
      <ActionForm action={updateInboxAction} onSuccess={() => router.refresh()}>
        <input type="hidden" name="type" value={type} />
        <input type="hidden" name="id" value={id} />
        <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
          <Select label="Status" name="status" defaultValue={status} options={STATUS_OPTIONS} />
          <TextArea label="Internal notes" name="adminNotes" defaultValue={adminNotes} rows={2} hint="Only admins see these notes." />
        </div>
      </ActionForm>
      {canDelete && (
        <ConfirmAction action={async (p, fd) => { const r = await deleteInboxAction(p, fd); if (r.ok) router.refresh(); return r; }} fields={{ type, id }} label="Delete" />
      )}
    </div>
  );
}
