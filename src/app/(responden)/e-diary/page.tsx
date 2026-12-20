import type { Metadata } from "next";
import { ButtonLink, Gambar, Kartu, JudulKartu } from "@/components/ui";
import { getResponden } from "@/lib/data";
import { JENIS_LABEL, emotikon, formatJam, formatTanggal, labelKetenangan, tanggalWIB } from "@/lib/program";
import { sesiBelumDiary } from "@/lib/rekap";
import { FormDiary } from "./form-diary";

export const metadata: Metadata = { title: "e-Diary · Mindful Breathing Exercise" };

export default async function DiaryPage({ searchParams }: { searchParams: Promise<{ sesi?: string }> }) {
  const { sesi } = await getResponden();
  const { sesi: pilih } = await searchParams;
  const target =
    (pilih ? sesi.find((s) => String(s.id) === pilih && s.jenis !== "mini" && !s.diary_pada) : undefined) ??
    sesiBelumDiary(sesi);
  const terakhir = sesi.filter((s) => s.diary_pada).slice(0, 4);

  return (
    <main className="flex flex-col gap-[18px] px-5 pt-8 pb-16 sm:px-16 lg:pt-11">
      <div className="flex flex-col gap-[6px]">
        <h1 className="text-[28px] leading-[1.1] font-extrabold text-plum sm:text-[32px]">
          Buku Harian Digital (e-Diary)
        </h1>
        <p className="text-[16px] leading-[1.5] text-soft">
          Isi setelah setiap latihan. Catatan tersimpan di menu Riwayat.
        </p>
      </div>
      <div className="flex flex-col items-start gap-[18px] lg:flex-row">
        <div className="w-full flex-1">
          {target ? (
            <FormDiary
              key={target.id}
              sesiId={target.id}
              judul={`Sesi ${formatTanggal(tanggalWIB(target.mulai))}`}
              mulai={formatJam(target.mulai)}
              ketuntasan={target.ketuntasan}
              pola={JENIS_LABEL[target.jenis]}
            />
          ) : (
            <Kartu className="flex flex-col items-start gap-3 p-7">
              <JudulKartu>Belum ada sesi untuk dicatat</JudulKartu>
              <p className="text-[15px] leading-[1.5] text-soft">
                e-Diary diisi setelah Anda memutar video panduan. Mulai latihan dulu, lalu kembali ke sini.
              </p>
              <ButtonLink href="/latihan" varian="mustard">
                Ke Ruang Latihan
              </ButtonLink>
            </Kartu>
          )}
        </div>
        <Kartu className="flex w-full flex-col lg:w-[440px] lg:shrink-0">
          <JudulKartu className="pb-2">Catatan terakhir</JudulKartu>
          {terakhir.length === 0 && (
            <p className="py-3 text-[14px] leading-[1.5] text-soft">Belum ada catatan.</p>
          )}
          {terakhir.map((s, i) => (
            <div key={s.id} className={`flex items-start gap-3 py-3 ${i ? "border-t border-line" : ""}`}>
              {s.ketenangan && <Gambar src={emotikon(s.ketenangan)} size={36} alt={labelKetenangan(s.ketenangan)} />}
              <div className="flex flex-1 flex-col gap-[2px] leading-[1.5]">
                <p className="text-[14px]">
                  <b className="text-ink">{formatTanggal(tanggalWIB(s.mulai))}</b>{" "}
                  <span className="text-soft">· {labelKetenangan(s.ketenangan)}</span>
                </p>
                <p className="text-[14px] text-ink">{s.catatan || "Tanpa catatan."}</p>
              </div>
            </div>
          ))}
        </Kartu>
      </div>
    </main>
  );
}
