"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button, Field, FormError, Gambar } from "@/components/ui";
import { daftar, type FormState } from "../actions";

export function RegisterForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(daftar, {});
  return (
    <form
      action={action}
      className="flex w-full max-w-[440px] flex-col gap-[14px] rounded-[20px] border border-line bg-card p-5 shadow-kartu"
    >
      <Field
        id="nama"
        name="nama"
        label="Nama lengkap"
        placeholder="Nama sesuai KTP"
        autoComplete="name"
        required
        defaultValue={state.fields?.nama}
      />
      <Field
        id="whatsapp"
        name="whatsapp"
        label="Nomor telepon (WhatsApp)"
        placeholder="08xxxxxxxxxx"
        inputMode="tel"
        autoComplete="tel"
        required
        defaultValue={state.fields?.whatsapp}
      />
      <Field
        id="tanggal_lahir"
        name="tanggal_lahir"
        label="Tanggal lahir"
        type="date"
        required
        defaultValue={state.fields?.tanggal_lahir}
        min="1900-01-01"
        max={new Date().toISOString().slice(0, 10)}
        onClick={(e) => {
          // Buka kalender saat kolom atau ikonnya diklik (indikator bawaan disembunyikan).
          try {
            e.currentTarget.showPicker?.();
          } catch {}
        }}
        className="w-full appearance-none rounded-[12px] border-[1.5px] border-line bg-bg px-[14px] py-[13px] pr-11 text-[16px] leading-[1.5] text-ink outline-none focus:border-berry [&::-webkit-calendar-picker-indicator]:opacity-0"
        ikon={
          <Gambar
            src="/figma/ikon-kalender.svg"
            size={20}
            className="pointer-events-none absolute top-1/2 right-[14px] -translate-y-1/2"
          />
        }
      />
      <FormError message={state.error} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Memproses…" : "Daftar"}
      </Button>
      <p className="text-center text-[15px] leading-[1.5] text-soft">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="font-bold text-berry hover:underline">
          Masuk
        </Link>
      </p>
    </form>
  );
}
