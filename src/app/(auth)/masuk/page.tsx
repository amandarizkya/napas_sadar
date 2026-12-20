import type { Metadata } from "next";
import { AuthHero } from "../hero";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk · Mindful Breathing Exercise" };

/* 01a · Masuk (Figma 7:2) */
export default function MasukPage() {
  return (
    <AuthHero
      baris1="Latihan napas sadar,"
      baris2="langsung dari browser."
      deskripsi="Tidak perlu memasang aplikasi. Masuk dengan nama dan kode responden yang Anda dapat saat mendaftar."
    >
      <LoginForm />
    </AuthHero>
  );
}
