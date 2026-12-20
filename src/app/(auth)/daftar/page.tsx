import type { Metadata } from "next";
import { AuthHero } from "../hero";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Daftar · Mindful Breathing Exercise" };

/* 01b · Daftar (Figma 55:86) */
export default function DaftarPage() {
  return (
    <AuthHero
      baris1="Daftar sekali,"
      baris2="latihan kapan saja."
      deskripsi="Buat akun dengan nama dan nomor telepon Anda. Setelah terdaftar, Anda bisa langsung masuk dan mulai latihan dari browser, tanpa memasang aplikasi."
    >
      <RegisterForm />
    </AuthHero>
  );
}
