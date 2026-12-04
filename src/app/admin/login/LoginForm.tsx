"use client";

import { ActionForm, TextInput } from "@/admin/ui";
import { useAT } from "@/admin/client-i18n";
import { loginAction } from "../actions";

export function LoginForm() {
  const t = useAT();
  return (
    <ActionForm action={loginAction} submitLabel={t("Log in")}>
      <TextInput label="Email" name="email" type="email" required dir="ltr" inputMode="email" />
      <TextInput label="Password" name="password" type="password" required dir="ltr" />
    </ActionForm>
  );
}
