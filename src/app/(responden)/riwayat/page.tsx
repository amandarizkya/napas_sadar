import type { Metadata } from "next";
import Link from "next/link";
import { Gambar, Kartu, JudulKartu } from "@/components/ui";
import { getResponden } from "@/lib/data";
import {
  JENIS_LABEL,
  MINGGU_PROGRAM,
  TARGET_SESI,
  emotikon,
  formatJam,
  formatTanggal,
  hariIni,
  labelKetenangan,
  nomorWa,
  tambahHari,
  tanggalWIB,
} from "@/lib/program";
import { ringkas, tuntas, type Sesi } from "@/lib/rekap";

export const metadata: Metadata = { title: "Riwayat & Bantuan · Mindful Breathing Exercise" };

const HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

const BANTUAN = [
  {
    judul: "Pusing atau kesemutan",
    isi: "Segera hentikan hitungan dan tahan napas. Bernapas normal secara alami sambil tetap duduk. Pada sesi berikutnya tiadakan fase tahan: pilih pola Lembut 4 : 6.",
  },
  {
    judul: "Sesak atau kelelahan berat",
    isi: "Hentikan latihan. Istirahat dalam posisi setengah duduk (semi-Fowler) dengan punggung disangga bantal, longgarkan pakaian, dan bernapas pelan sesuai kemampuan. Bila sesak tidak membaik atau disertai nyeri dada, segera ke IGD terdekat atau hubungi 119.",
  },
  {
    judul: "Panik atau tangis berkepanjangan",
    isi: "Buka mata, lihat sekeliling, dan rasakan telapak kaki menapak lantai. Minum air hangat perlahan. Tidak apa-apa menghentikan sesi hari ini. Ceritakan kepada keluarga atau hubungi peneliti bila perasaan ini sering muncul.",
  },
  {
    judul: "Video atau suara tidak keluar",
    isi: "Periksa volume perangkat dan tombol suara di pemutar, lalu muat ulang halaman. Gunakan Chrome versi terbaru dan pastikan koneksi internet stabil. Bila masih bermasalah, hubungi peneliti lewat WhatsApp.",
  },
  {
    judul: "Tidak bisa masuk",
    isi: "Pastikan nama ditulis sama seperti saat mendaftar dan Kode Responden diketik lengkap (contoh MBE-12345). Lupa kode? Hubungi peneliti lewat WhatsApp untuk dibantu.",
  },
];

function warnaHari(sesiHari: Sesi[]) {
  if (sesiHari.some(tuntas)) return "bg-berry text-white";
  if (sesiHari.length) return "bg-mustard text-on-mustard";
  return "bg-peach text-plum";
}

export default async function RiwayatPage() {
  const { profil, sesi } = await getResponden();
  const r = ringkas(profil, sesi);
  const hari = hariIni();
  const perHari = new Map<string, Sesi[]>();
  for (const s of sesi) {
    const k = tanggalWIB(s.mulai);
    perHari.set(k, [...(perHari.get(k) ?? []), s]);
  }
  const waPeneliti = nomorWa(process.env.NEXT_PUBLIC_WA_PENELITI);
  const log = sesi.slice(0, 20);
  const totalVideo = r.jumlahSesiVideo;

  const meter = [
    {
      label: `Sesi tuntas (target ${TARGET_SESI.min}–${TARGET_SESI.max})`,
      nilai: `${r.sesiTuntas} sesi`,
      persen: (r.sesiTuntas / TARGET_SESI.min) * 100,
      warna: "bg-berry",
    },
    {
      label: `Batas minimal kepatuhan (${TARGET_SESI.minimal} sesi)`,
      nilai: `${Math.min(r.sesiTuntas, TARGET_SESI.minimal)} dari ${TARGET_SESI.minimal}`,
      persen: (r.sesiTuntas / TARGET_SESI.minimal) * 100,
      warna: "bg-leaf",
    },
    {
      label: "Rata-rata ketuntasan video",
      nilai: `${r.rataKetuntasan}%`,
      persen: r.rataKetuntasan,
      warna: "bg-gold",
    },
  ];

  return (
    <main className="flex flex-col gap-[18px] px-5 pt-8 pb-16 sm:px-16 lg:pt-11">
      <div className="flex flex-col gap-[6px]">
        <h1 className="text-[28px] leading-[1.1] font-extrabold text-plum sm:text-[32px]">Riwayat & Bantuan</h1>
        <p className="text-[16px] leading-[1.5] text-soft">Rekap latihan Anda selama 4 minggu program.</p>
      </div>

      <div className="flex flex-col items-start gap-[18px] lg:flex-row">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-[18px]">
          <div className="flex flex-col gap-[18px] xl:flex-row">
            <Kartu className="flex flex-1 flex-col gap-3">
              <JudulKartu>Kalender 4 minggu</JudulKartu>
              <div className="flex flex-col gap-2">
                {Array.from({ length: MINGGU_PROGRAM }, (_, m) => (
                  <div key={m} className="flex items-center gap-[6px]">
                    <span className="w-8 shrink-0 text-[13px] font-bold text-soft">M{m + 1}</span>
                    {Array.from({ length: 7 }, (_, d) => {
                      const tgl = tambahHari(profil.mulai_program, m * 7 + d);
                      const tgDate = new Date(`${tgl}T00:00:00Z`);
                      const daftar = perHari.get(tgl) ?? [];
                      const nanti = tgl > hari;
                      const kini = tgl === hari;
                      return (
                        <div
                          key={d}
                          title={formatTanggal(tgl)}
                          className={`flex h-[52px] min-w-0 flex-1 flex-col items-center justify-center rounded-[10px] leading-[1.1] ${warnaHari(daftar)} ${
                            nanti ? "opacity-45" : ""
                          } ${kini ? "ring-2 ring-plum ring-offset-1" : ""}`}
                        >
                          <span className="text-[10px] font-semibold opacity-80">{HARI[tgDate.getUTCDay()]}</span>
                          <span className="text-[14px] font-bold">{tgDate.getUTCDate()}</span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[12px] leading-[1.5] text-soft">
                <Legenda kelas="bg-berry">Sesi tuntas</Legenda>
                <Legenda kelas="bg-mustard">Belum tuntas / mini-practice</Legenda>
                <Legenda kelas="bg-peach">Belum latihan</Legenda>
                <Legenda kelas="border-2 border-plum">Hari ini</Legenda>
              </div>
            </Kartu>

            <Kartu className="flex flex-col gap-4 xl:w-[380px]">
              <JudulKartu>Kepatuhan</JudulKartu>
              {meter.map((x) => (
                <div key={x.label} className="flex flex-col gap-2">
                  <div className="flex items-baseline justify-between gap-3 text-[14px] leading-[1.4]">
                    <span className="text-ink">{x.label}</span>
                    <span className="font-bold whitespace-nowrap text-plum">{x.nilai}</span>
                  </div>
                  <div className="h-[10px] rounded-full bg-peach">
                    <div className={`h-[10px] rounded-full ${x.warna}`} style={{ width: `${Math.min(100, x.persen)}%` }} />
                  </div>
                </div>
              ))}
              <p className="text-[13px] leading-[1.5] text-soft">
                Total akses latihan: {totalVideo} sesi · mini-practice: {r.jumlahMini} kali. Sesi dihitung tuntas bila
                video ≥ 80% dan e-Diary dikonfirmasi.
              </p>
            </Kartu>
          </div>

        </div>

        <aside id="bantuan" className="flex w-full scroll-mt-6 flex-col gap-[14px] lg:w-[400px] lg:shrink-0">
          <a
            href={waPeneliti ? `https://wa.me/${waPeneliti}` : undefined}
            target="_blank"
            rel="noreferrer"
            aria-disabled={!waPeneliti}
            className="flex items-center gap-3 rounded-[20px] bg-leaf p-5 text-white"
          >
            <Gambar src="/figma/ikon-whatsapp.svg" size={34} />
            <span className="flex flex-col leading-[1.4]">
              <span className="text-[17px] font-bold">Hubungi peneliti via WhatsApp</span>
              <span className="text-[14px] opacity-90">Untuk kendala teknis website</span>
            </span>
          </a>
          <section className="flex flex-col gap-2 rounded-[20px] border-2 border-berry bg-card p-5">
            <h2 className="text-[18px] leading-[1.2] font-bold text-berry">Darurat medis</h2>
            <p className="text-[15px] leading-[1.5] text-ink">
              Sesak berat atau nyeri dada: hentikan latihan dan segera ke IGD terdekat atau hubungi{" "}
              <a href="tel:119" className="font-bold text-berry underline">
                119
              </a>{" "}
              (layanan gawat darurat).
            </p>
          </section>
          <Kartu className="flex flex-col">
            <JudulKartu className="pb-2">Panduan keamanan & bantuan</JudulKartu>
            {BANTUAN.map((b, i) => (
              <details key={b.judul} open={i === 0} className={`group ${i ? "border-t border-line" : ""}`}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3 text-[15px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {b.judul}
                  <span className="text-[20px] leading-none font-bold text-berry">
                    <span className="tanda-buka">+</span>
                    <span className="tanda-tutup">–</span>
                  </span>
                </summary>
                <p className="pb-3 text-[14px] leading-[1.5] text-soft">{b.isi}</p>
              </details>
            ))}
          </Kartu>
        </aside>
      </div>

      <Kartu className="flex flex-col gap-3">
        <JudulKartu>Log latihan</JudulKartu>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[14px] leading-[1.4]">
            <thead>
              <tr className="bg-bg text-[12px] font-bold text-soft">
                <th className="rounded-l-[10px] px-3 py-[10px]">Tanggal</th>
                <th className="px-3 py-[10px]">Waktu akses</th>
                <th className="px-3 py-[10px]">Jenis</th>
                <th className="px-3 py-[10px] text-right">Ketuntasan video</th>
                <th className="px-3 py-[10px]">Selesai latihan</th>
                <th className="px-3 py-[10px]">Ketenangan</th>
                <th className="rounded-r-[10px] px-3 py-[10px]">Catatan</th>
              </tr>
            </thead>
            <tbody>
              {log.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-5 text-center text-soft">
                    Belum ada latihan. Mulai dari{" "}
                    <Link href="/latihan" className="font-bold text-berry underline">
                      Ruang Latihan
                    </Link>
                    .
                  </td>
                </tr>
              )}
              {log.map((s) => (
                <tr key={s.id} className="border-b border-line last:border-0">
                  <td className="px-3 py-3 font-semibold whitespace-nowrap text-ink">
                    {formatTanggal(tanggalWIB(s.mulai))}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-ink">
                    {formatJam(s.mulai)}–{formatJam(s.akses_terakhir)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-ink">{JENIS_LABEL[s.jenis]}</td>
                  <td className="px-3 py-3 text-right font-semibold text-ink">{s.ketuntasan}%</td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {s.jenis === "mini" ? (
                      <span className="text-soft">–</span>
                    ) : s.selesai_latihan ? (
                      <span className="font-bold text-leaf">Ya</span>
                    ) : (
                      <Link href={`/e-diary?sesi=${s.id}`} className="font-bold text-berry underline">
                        Isi e-Diary
                      </Link>
                    )}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {s.ketenangan ? (
                      <span className="flex items-center gap-2 text-ink">
                        <Gambar src={emotikon(s.ketenangan)} size={24} />
                        {labelKetenangan(s.ketenangan)}
                      </span>
                    ) : (
                      <span className="text-soft">–</span>
                    )}
                  </td>
                  <td className="max-w-[240px] px-3 py-3 text-soft">{s.catatan || "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Kartu>
    </main>
  );
}

function Legenda({ kelas, children }: { kelas: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-[6px]">
      <span className={`size-3 rounded-[4px] ${kelas}`} />
      {children}
    </span>
  );
}
