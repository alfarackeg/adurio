"use client";

import { useRouter } from "next/navigation";
import { ActionForm, Card, ConfirmAction, Details, Select, TextInput } from "@/admin/ui";
import { useAT } from "@/admin/client-i18n";
import { addAdminAction, updateAdminAction } from "@/app/admin/_actions/admins";

type A = { id: string; email: string; name: string; role: "OWNER" | "EDITOR"; active: boolean; lastLoginAt: string | null; mustChangePassword: boolean };

export function AdminsEditor({ me, admins }: { me: string; admins: A[] }) {
  const t = useAT();
  const router = useRouter();
  const wrap = (fn: typeof updateAdminAction) => async (p: Parameters<typeof fn>[0], fd: FormData) => { const r = await fn(p, fd); if (r.ok) router.refresh(); return r; };
  return (
    <div className="space-y-6">
      <ul className="space-y-2">
        {admins.map((a) => (
          <li key={a.id} className="rounded-card border border-line bg-surface p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-48 flex-1">
                <p className="font-bold" dir="ltr">{a.email} {a.id === me && <span className="text-xs text-primary">({t("You")})</span>}</p>
                <p className="text-xs text-ink-muted">
                  {a.name && `${a.name} · `}{t(a.role === "OWNER" ? "Owner" : "Editor")} · {a.active ? t("Active") : t("Inactive")} · {t("Last login")}: {a.lastLoginAt ?? t("Never")}
                </p>
              </div>
              {a.id !== me && (
                <>
                  <ConfirmAction action={wrap(updateAdminAction)} fields={{ id: a.id, op: "role" }} label={a.role === "OWNER" ? "Editor" : "Owner"} variant="outline" />
                  <ConfirmAction action={wrap(updateAdminAction)} fields={{ id: a.id, op: "active" }} label={a.active ? "Deactivate" : "Activate"} variant={a.active ? "danger" : "outline"} />
                </>
              )}
            </div>
            <div className="mt-3">
              <Details summary={<span className="text-sm font-semibold text-primary">{t("Reset password")}</span>}>
                <ActionForm action={wrap(updateAdminAction)} resetOnSuccess>
                  <input type="hidden" name="id" value={a.id} />
                  <input type="hidden" name="op" value="reset" />
                  <TextInput label="Temporary password" name="password" type="text" dir="ltr" hint="They will be asked to change it at first login." />
                </ActionForm>
              </Details>
            </div>
          </li>
        ))}
      </ul>
      <Card title="Add admin">
        <ActionForm action={async (p, fd) => { const r = await addAdminAction(p, fd); if (r.ok) router.refresh(); return r; }} resetOnSuccess>
          <div className="grid gap-4 md:grid-cols-2">
            <TextInput label="Email" name="email" type="email" required dir="ltr" />
            <TextInput label="Name" name="name" />
            <TextInput label="Temporary password" name="password" required dir="ltr" hint="They will be asked to change it at first login." />
            <Select label="Role" name="role" defaultValue="EDITOR" options={[{ value: "EDITOR", label: "Editor" }, { value: "OWNER", label: "Owner" }]} />
          </div>
        </ActionForm>
      </Card>
    </div>
  );
}
