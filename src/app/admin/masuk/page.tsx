import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin-header";
import { Footer, Gambar } from "@/components/ui";
import { AdminLoginForm } from "./form";

export const metadata: Metadata = { title: "Masuk Admin · Mindful Breathing Exercise" };

export default function AdminMasukPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <AdminHeader />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-12">
        <section className="flex w-full max-w-[460px] flex-col gap-[14px] rounded-[20px] border border-line bg-card p-6 shadow-kartu sm:p-8">
          <Gambar src="/figma/ikon-admin.svg" size={52} />
          <h1 className="text-[26px] leading-[1.15] font-extrabold text-plum sm:text-[28px]">Masuk sebagai peneliti</h1>
          <p className="text-[15px] leading-[1.5] text-soft">
            Halaman pemantauan hanya untuk peneliti dan pembimbing. Data responden bersifat rahasia.
          </p>
          <AdminLoginForm />
        </section>
        <p className="text-[14px] leading-[1.5] text-soft">Lupa kata sandi? Hubungi pengelola sistem.</p>
      </main>
      <Footer admin />
    </div>
  );
}
