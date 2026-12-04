"use client";

import { ActionForm, Card, TextInput } from "@/admin/ui";
import { useAT } from "@/admin/client-i18n";
import { useRouter } from "next/navigation";
import { changePasswordAction } from "../../actions";

export function AccountForm({ name }: { name: string }) {
  const t = useAT();
  const router = useRouter();
  return (
    <Card title="Change password">
      <ActionForm action={changePasswordAction} resetOnSuccess onSuccess={() => setTimeout(() => { router.push("/admin"); router.refresh(); }, 800)} submitLabel={t("Change password")}>
        <TextInput label="Name" name="name" defaultValue={name} />
        <TextInput label="Current password" name="current" type="password" required dir="ltr" />
        <TextInput label="New password" name="next" type="password" required dir="ltr" hint="At least 10 characters." />
        <TextInput label="Confirm new password" name="confirm" type="password" required dir="ltr" />
      </ActionForm>
    </Card>
  );
}
