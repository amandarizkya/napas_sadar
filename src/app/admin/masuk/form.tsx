"use client";

import { useActionState } from "react";
import { masukAdmin, type FormState } from "@/app/(auth)/actions";
import { Button, Field, FormError } from "@/components/ui";

export function AdminLoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(masukAdmin, {});
  return (
    <form action={action} className="flex flex-col gap-[14px]">
      <Field
        id="email"
        name="email"
        type="email"
        label="Email peneliti"
        placeholder="nama@email.com"
        autoComplete="email"
        required
        defaultValue={state.fields?.email}
      />
      <Field id="password" name="password" type="password" label="Kata sandi" autoComplete="current-password" required />
      <FormError message={state.error} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Memproses…" : "Masuk ke dashboard"}
      </Button>
    </form>
  );
}
