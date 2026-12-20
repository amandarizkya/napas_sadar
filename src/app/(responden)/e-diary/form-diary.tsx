"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { BadgeTahap, Button, FormError, Gambar } from "@/components/ui";
import { KETENANGAN, emotikon } from "@/lib/program";
import { simpanDiary, type DiaryState } from "../actions";

export function FormDiary({
  sesiId,
  judul,
  mulai,
  ketuntasan,
  pola,
}: {
  sesiId: number;
  judul: string;
  mulai: string;
  ketuntasan: number;
  pola: string;
}) {
  const [state, action, pending] = useActionState<DiaryState, FormData>(simpanDiary, {});
  const [selesai, setSelesai] = useState(false);
  const [nilai, setNilai] = useState<number | null>(null);

  if (state.ok) {
    return (
      <section className="flex flex-col items-start gap-3 rounded-[20px] border border-line bg-card p-7 shadow-kartu">
        <Gambar src="/figma/ikon-berhasil.svg" size={56} />
        <h2 className="text-[22px] leading-[1.2] font-extrabold text-plum">Catatan tersimpan</h2>
        <p className="text-[15px] leading-[1.5] text-soft">
          Terima kasih. Sesi ini sudah masuk ke Riwayat latihan Anda.
        </p>
        <div className="flex flex-wrap gap-[10px]">
          <Link href="/riwayat" className="rounded-full bg-band px-[22px] py-[14px] text-[16px] font-bold text-white">
            Lihat Riwayat
          </Link>
          <Link
            href="/latihan"
            className="rounded-full border-2 border-plum px-[22px] py-[14px] text-[16px] font-bold text-plum"
          >
            Kembali ke Ruang Latihan
          </Link>
        </div>
      </section>
    );
  }

  return (
    <form
      action={action}
      className="flex flex-col gap-5 rounded-[20px] border border-line bg-card p-5 shadow-kartu sm:p-6"
    >
      <input type="hidden" name="sesi_id" value={sesiId} />
      <input type="hidden" name="selesai" value={selesai ? "1" : ""} />
      <input type="hidden" name="ketenangan" value={nilai ?? ""} />
      <div className="flex flex-col gap-1">
        <h2 className="text-[20px] leading-[1.2] font-extrabold text-plum">{judul}</h2>
        <p className="text-[14px] leading-[1.5] text-soft">
          Mulai <b className="text-plum">{mulai}</b> · Ketuntasan video <b className="text-plum">{ketuntasan}%</b> ·
          Pola <b className="text-plum">{pola}</b>
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-[10px]">
          <BadgeTahap tahap={1} />
          <span className="text-[16px] font-bold text-ink">Konfirmasi</span>
        </div>
        <button
          type="button"
          onClick={() => setSelesai(true)}
          aria-pressed={selesai}
          className={`rounded-full px-[22px] py-[18px] text-[17px] font-bold transition-colors ${
            selesai ? "bg-leaf text-white" : "bg-band text-white hover:bg-[#6a1a35]"
          }`}
        >
          {selesai ? "✓ Latihan selesai" : "Selesai Latihan"}
        </button>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="flex items-center gap-[10px] pb-3">
          <BadgeTahap tahap={2} />
          <span className="text-[16px] font-bold text-ink">Seberapa tenang Anda sekarang?</span>
        </legend>
        <div className="grid grid-cols-5 gap-2">
          {KETENANGAN.map((k) => {
            const aktif = nilai === k.nilai;
            return (
              <button
                key={k.nilai}
                type="button"
                onClick={() => setNilai(k.nilai)}
                aria-pressed={aktif}
                className={`flex flex-col items-center gap-2 rounded-[16px] border-2 px-1 py-3 transition-colors ${
                  aktif ? "border-berry bg-blush" : "border-line bg-bg hover:border-berry/50"
                }`}
              >
                <Gambar src={emotikon(k.nilai)} size={44} className="size-9 sm:size-11" />
                <span className={`text-center text-[12px] leading-[1.3] ${aktif ? "font-bold text-plum" : "text-ink"}`}>
                  {k.label}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className="flex flex-col gap-3">
        <span className="flex items-center gap-[10px]">
          <BadgeTahap tahap={3} />
          <span className="text-[16px] font-bold text-ink">Catatan singkat (opsional)</span>
        </span>
        <textarea
          name="catatan"
          maxLength={1000}
          placeholder="Misalnya: napas terasa lebih lega, sempat pusing di siklus progresif…"
          className="h-[86px] resize-y rounded-[12px] border-[1.5px] border-line bg-bg px-[14px] py-3 text-[15px] leading-[1.5] text-ink outline-none placeholder:text-soft focus:border-berry"
        />
      </label>

      <FormError message={state.error} />
      <div>
        <Button varian="mustard" type="submit" disabled={pending}>
          {pending ? "Menyimpan…" : "Simpan ke Riwayat"}
        </Button>
      </div>
    </form>
  );
}
