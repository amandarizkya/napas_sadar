import type { Metadata } from "next";
import { ButtonLink, Gambar } from "@/components/ui";
import { getResponden } from "@/lib/data";
import { formatTelepon } from "@/lib/program";

export const metadata: Metadata = { title: "Pendaftaran berhasil · Mindful Breathing Exercise" };

/* 01c · Pendaftaran berhasil (Figma 55:155) */
export default async function BerhasilPage() {
  const { profil } = await getResponden();
  const baris = [
    ["Nama", profil.nama],
    ["Nomor telepon", formatTelepon(profil.whatsapp)],
    ["Kode Responden", profil.kode_responden ?? "–"],
  ];
  return (
    <main className="flex flex-1 flex-col items-center gap-5 px-5 pt-16 pb-24 lg:pt-[88px] lg:pb-[120px]">
      <section className="flex w-full max-w-[480px] flex-col items-center gap-[14px] rounded-[24px] border border-line bg-card px-6 pt-9 pb-8 shadow-kartu sm:px-8">
        <Gambar src="/figma/ikon-berhasil.svg" size={72} />
        <h1 className="text-center text-[28px] leading-[1.1] font-extrabold text-plum">Pendaftaran berhasil</h1>
        <p className="text-center text-[15px] leading-[1.5] text-soft">
          Akun Anda sudah dibuat. Masuk dengan nama dan kode responden berikut setiap kali ingin berlatih. Catat
          atau foto kode ini.
        </p>
        <dl className="flex w-full flex-col rounded-[14px] bg-bg px-4 leading-[1.5]">
          {baris.map(([k, v], i) => (
            <div
              key={k}
              className={`flex items-start justify-between gap-4 py-3 ${i < baris.length - 1 ? "border-b border-line" : ""}`}
            >
              <dt className="text-[14px] text-soft">{k}</dt>
              <dd
                className={`text-right text-[15px] font-bold ${k === "Kode Responden" ? "text-berry" : "text-ink"}`}
              >
                {v}
              </dd>
            </div>
          ))}
        </dl>
        <ButtonLink href="/latihan" className="w-full">
          Mulai latihan sekarang
        </ButtonLink>
        <p className="text-center text-[13px] leading-[1.5] text-soft">
          Latihan minimal 2–3 kali per minggu selama 4 minggu. Peneliti akan mengirim pengingat lewat WhatsApp.
        </p>
      </section>
    </main>
  );
}
