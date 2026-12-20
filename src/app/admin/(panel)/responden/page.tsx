import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui";
import { TabelResponden, bacaParam } from "@/components/tabel-responden";
import { dataPanel } from "@/lib/admin";

export const metadata: Metadata = { title: "Data Responden · Admin Mindful Breathing Exercise" };

export default async function RespondenPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string; hal?: string }>;
}) {
  const { baris } = await dataPanel();
  const { q, filter, halaman } = bacaParam(await searchParams);
  return (
    <main className="flex flex-col gap-[18px] px-5 pt-8 pb-16 sm:px-16 lg:pt-11">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex flex-1 flex-col gap-[6px]">
          <h1 className="text-[28px] leading-[1.1] font-extrabold text-plum sm:text-[32px]">Data Responden</h1>
          <p className="text-[16px] leading-[1.5] text-soft">
            {baris.length} responden kelompok intervensi. Pilih Detail untuk melihat log latihan dan e-Diary.
          </p>
        </div>
        <ButtonLink href="/admin/unduh" varian="outline" prefetch={false}>
          Unduh data (Excel)
        </ButtonLink>
      </div>
      <TabelResponden
        baris={baris}
        basePath="/admin/responden"
        q={q}
        filter={filter}
        halaman={halaman}
        perHalaman={20}
      />
    </main>
  );
}
