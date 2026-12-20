"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button, Field, FormError } from "@/components/ui";
import { masuk, type FormState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(masuk, {});
  return (
    <form
      action={action}
      className="flex w-full max-w-[440px] flex-col gap-[14px] rounded-[20px] border border-line bg-card p-5 shadow-kartu"
    >
      <Field
        id="nama"
        name="nama"
        label="Nama"
        placeholder="Nama lengkap Anda"
        autoComplete="name"
        required
        defaultValue={state.fields?.nama}
      />
      <Field
        id="kode"
        name="kode"
        label="Kode Responden"
        placeholder="ABC-12345"
        autoCapitalize="characters"
        autoComplete="off"
        required
        defaultValue={state.fields?.kode}
      />
      <FormError message={state.error} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Memproses…" : "Masuk"}
      </Button>
      <p className="text-center text-[15px] leading-[1.5] text-soft">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-bold text-berry hover:underline">
          Daftar di sini
        </Link>
      </p>
    </form>
  );
}
