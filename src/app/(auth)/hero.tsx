import type { ReactNode } from "react";
import { Gambar, Pill } from "@/components/ui";

/* Kolom kiri + ilustrasi napas, dipakai halaman Masuk dan Daftar (Figma 7:11, 55:94). */
export function AuthHero({
  baris1,
  baris2,
  deskripsi,
  children,
}: {
  baris1: string;
  baris2: string;
  deskripsi: string;
  children: ReactNode;
}) {
  return (
    <main className="flex flex-1 flex-col items-center gap-14 px-5 pt-10 pb-16 sm:px-16 lg:flex-row lg:pt-16 lg:pb-20">
      <div className="flex w-full flex-1 flex-col items-start gap-[18px]">
        <Pill className="whitespace-normal">Pasien kanker payudara · Wilayah Puskesmas Mlati</Pill>
        <h1 className="text-[38px] leading-[1.05] font-extrabold text-plum sm:text-[52px]">
          {baris1}
          <br />
          <span className="text-berry">{baris2}</span>
        </h1>
        <p className="max-w-[520px] text-[16px] leading-[1.5] text-soft">{deskripsi}</p>
        {children}
      </div>
      <Gambar
        src="/figma/ilustrasi-napas.svg"
        size={460}
        className="hidden size-[300px] sm:block lg:size-[460px]"
      />
    </main>
  );
}
