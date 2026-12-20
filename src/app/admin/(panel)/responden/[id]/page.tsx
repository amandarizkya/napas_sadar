import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, Gambar, Kartu, JudulKartu, StatusPill } from "@/components/ui";
import { getDetailResponden } from "@/lib/data";
import {
  JENIS_LABEL_ADMIN,
  KETENANGAN,
  MINGGU_PROGRAM,
  TARGET_SESI,
  emotikon,
  formatJam,
  formatTanggal,
  formatTanggalPendek,
  formatTelepon,
  hariIni,
  inisial,
  labelKetenangan,
  namaPanggilan,
  nomorWa,
  selisihHari,
  tanggalWIB,
} from "@/lib/program";
import { STATUS_KELAS, STATUS_LABEL, kategoriCope, kategoriPss, ringkas, type Sesi } from "@/lib/rekap";
import { FormSkor } from "./form-skor";

export const metadata: Metadata = { title: "Detail Responden · Admin Mindful Breathing Exercise" };

export default async function DetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getDetailResponden(id);
  if (!data) notFound();
  const { profil, sesi } = data;
  const r = ringkas(profil, sesi);
  const wa = nomorWa(profil.whatsapp);
  const pesan = `Halo Ibu ${namaPanggilan(profil.nama)}, ini dari peneliti Mindful Breathing Exercise. Sudah ${r.tuntasMingguIni} sesi minggu ini. Yuk luangkan 5 menit untuk latihan napas hari ini.`;
  const terakhir = sesi.find((s) => s.jenis !== "mini");
  const hariTerakhir = terakhir ? selisihHari(tanggalWIB(terakhir.mulai), hariIni()) : null;

  const stat = [
    {
      label: "Sesi tuntas",
      nilai: (
        <>
          {r.sesiTuntas} <span className="text-[16px] font-semibold text-ink">dari {TARGET_SESI.min}–{TARGET_SESI.max}</span>
        </>
      ),
      ket: `Batas minimal kepatuhan: ${TARGET_SESI.minimal} sesi`,
    },
    {
      label: "Ketuntasan video",
      nilai: (
        <>
          {r.rataKetuntasan} <span className="text-[16px] font-semibold text-ink">%</span>
        </>
      ),
      ket: `Rata-rata ${r.jumlahSesiVideo} sesi`,
    },
    {
      label: "Mini-practice",
      nilai: (
        <>
          {r.jumlahMini} <span className="text-[16px] font-semibold text-ink">kali</span>
        </>
      ),
      ket: r.miniTerakhir ? `Terakhir ${formatTanggal(tanggalWIB(r.miniTerakhir), false)}` : "Belum pernah",
    },
    {
      label: "Latihan terakhir",
      nilai: (
        <span className="text-[30px]">
          {hariTerakhir == null ? "–" : hariTerakhir === 0 ? "Hari ini" : hariTerakhir === 1 ? "Kemarin" : `${hariTerakhir} hari lalu`}
        </span>
      ),
      ket: terakhir ? `${formatTanggal(tanggalWIB(terakhir.mulai))}, ${formatJam(terakhir.mulai)}` : "Belum pernah latihan",
    },
  ];

  return (
    <main className="flex flex-col gap-[18px] px-5 pt-8 pb-16 sm:px-16 lg:pt-11">
      <nav className="text-[14px] text-soft" aria-label="Breadcrumb">
        <Link href="/admin/responden" className="font-semibold text-berry hover:underline">
          ‹ Data Responden
        </Link>{" "}
        / <span className="text-ink">{profil.nama}</span>
      </nav>

      <Kartu className="flex flex-col gap-4 p-6 md:flex-row md:items-center">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-blush text-[22px] font-extrabold text-berry">
          {inisial(profil.nama)}
        </span>
        <div className="flex flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[26px] leading-[1.15] font-extrabold text-plum">{profil.nama}</h1>
            <StatusPill kelas={STATUS_KELAS[r.status]}>{STATUS_LABEL[r.status]}</StatusPill>
          </div>
          <p className="text-[14px] leading-[1.5] text-soft">
            {formatTelepon(profil.whatsapp)} · Kode {profil.kode_responden ?? "–"} · Mulai{" "}
            {formatTanggal(profil.mulai_program, false)} · Minggu ke-{Math.min(r.minggu, MINGGU_PROGRAM)} dari{" "}
            {MINGGU_PROGRAM} · Kelompok {profil.kelompok}
          </p>
          <p className="text-[13px] leading-[1.5] text-soft">{r.alasan}</p>
        </div>
        <div className="flex flex-wrap gap-[10px]">
          {wa && (
            <a
              href={`https://wa.me/${wa}?text=${encodeURIComponent(pesan)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-leaf px-5 py-3 text-[15px] font-bold text-white"
            >
              <Gambar src="/figma/ikon-wa-putih.svg" size={18} />
              Kirim pengingat
            </a>
          )}
          <ButtonLink href={`/admin/unduh?id=${profil.id}`} varian="outline" prefetch={false} className="py-3 text-[15px]">
            Unduh data
          </ButtonLink>
        </div>
      </Kartu>

      <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-4">
        {stat.map((s) => (
          <Kartu key={s.label} className="flex flex-col gap-1">
            <p className="text-[14px] font-semibold text-soft">{s.label}</p>
            <p className="text-[40px] leading-[1.1] font-extrabold text-plum">{s.nilai}</p>
            <p className="text-[13px] text-soft">{s.ket}</p>
          </Kartu>
        ))}
      </div>

      <div className="flex flex-col gap-[18px] lg:flex-row">
        <Kartu className="flex flex-1 flex-col gap-3">
          <JudulKartu>Tren ketenangan pascasesi</JudulKartu>
          <GrafikTren sesi={sesi} />
        </Kartu>
        <Kartu className="flex flex-col gap-4 lg:w-[440px] lg:shrink-0">
          <div className="flex flex-wrap items-center gap-3">
            <JudulKartu className="flex-1">Pengukuran</JudulKartu>
            <FormSkor
              id={profil.id}
              nilai={{ pss_pre: profil.pss_pre, pss_post: profil.pss_post, cope_pre: profil.cope_pre, cope_post: profil.cope_post }}
            />
          </div>
          <Ukur
            judul="PSS-10"
            ket="0–40 · ringan 0–13, sedang 14–26, berat 27–40"
            pre={profil.pss_pre}
            post={profil.pss_post}
            kategori={kategoriPss}
          />
          <Ukur
            judul="Brief COPE"
            ket="21–84 · adaptif ≥ 52,5"
            pre={profil.cope_pre}
            post={profil.cope_post}
            kategori={kategoriCope}
          />
        </Kartu>
      </div>

      <Kartu className="flex flex-col gap-3">
        <JudulKartu>Log latihan & e-Diary</JudulKartu>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-[14px] leading-[1.4]">
            <thead>
              <tr className="bg-bg text-[12px] font-bold text-soft">
                <th className="rounded-l-[12px] px-3 py-[10px]">Tanggal</th>
                <th className="px-3 py-[10px]">Waktu akses</th>
                <th className="px-3 py-[10px]">Video</th>
                <th className="px-3 py-[10px]">Ketuntasan video</th>
                <th className="px-3 py-[10px]">Selesai latihan</th>
                <th className="px-3 py-[10px]">Ketenangan</th>
                <th className="rounded-r-[12px] px-3 py-[10px]">Catatan pasien</th>
              </tr>
            </thead>
            <tbody>
              {sesi.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-soft">
                    Belum ada latihan.
                  </td>
                </tr>
              )}
              {sesi.map((s) => (
                <tr key={s.id} className="border-b border-line last:border-0">
                  <td className="px-3 py-3 font-semibold whitespace-nowrap text-ink">{formatTanggal(tanggalWIB(s.mulai))}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-ink">
                    {formatJam(s.mulai)}–{formatJam(s.akses_terakhir)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-ink">{JENIS_LABEL_ADMIN[s.jenis]}</td>
                  <td className="px-3 py-3 text-ink">{s.ketuntasan}%</td>
                  <td className="px-3 py-3">
                    {s.jenis === "mini" ? (
                      <span className="text-soft">–</span>
                    ) : s.selesai_latihan ? (
                      <span className="font-bold text-leaf">Ya</span>
                    ) : (
                      <span className="font-bold text-berry">Belum</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {s.ketenangan ? (
                      <span className="flex items-center gap-2 whitespace-nowrap text-ink">
                        <Gambar src={emotikon(s.ketenangan)} size={22} />
                        {labelKetenangan(s.ketenangan)}
                      </span>
                    ) : (
                      <span className="text-soft">–</span>
                    )}
                  </td>
                  <td className="max-w-[280px] px-3 py-3 text-soft">
                    {s.jenis === "mini" ? "–" : s.diary_pada ? s.catatan || "–" : "Belum mengisi e-Diary"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Kartu>
    </main>
  );
}

function Ukur({
  judul,
  ket,
  pre,
  post,
  kategori,
}: {
  judul: string;
  ket: string;
  pre: number | null;
  post: number | null;
  kategori: (n: number) => { label: string; kelas: string };
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[15px] font-bold text-ink">
        {judul} <span className="text-[13px] font-normal text-soft">({ket})</span>
      </p>
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: "Pre-test", n: pre },
          { label: "Post-test", n: post },
        ].map((x) => (
          <div key={x.label} className="flex flex-col gap-1 rounded-[14px] bg-bg p-3">
            <span className="text-[12px] font-semibold text-soft">{x.label}</span>
            {x.n == null ? (
              <span className="text-[15px] font-semibold text-soft">Belum diisi</span>
            ) : (
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-[24px] font-extrabold text-plum">{x.n}</span>
                <StatusPill kelas={kategori(x.n).kelas}>{kategori(x.n).label}</StatusPill>
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* Grafik garis ketenangan (1–5) per sesi yang sudah diisi e-Diary, maksimal 10 terakhir. */
function GrafikTren({ sesi }: { sesi: Sesi[] }) {
  const titik = sesi
    .filter((s) => s.ketenangan != null)
    .slice(0, 10)
    .reverse();
  if (titik.length === 0)
    return <p className="py-8 text-center text-[14px] text-soft">Belum ada e-Diary yang diisi.</p>;

  const W = 520;
  const H = 240;
  const kiri = 110;
  const kanan = 24;
  const atas = 16;
  const bawah = 36;
  const y = (n: number) => atas + ((5 - n) / 4) * (H - atas - bawah);
  const x = (i: number) =>
    titik.length === 1 ? (kiri + W - kanan) / 2 : kiri + (i / (titik.length - 1)) * (W - kiri - kanan);
  const garis = titik.map((s, i) => `${x(i)},${y(s.ketenangan!)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Grafik tren ketenangan">
      {KETENANGAN.map((k) => (
        <g key={k.nilai}>
          <line x1={kiri - 8} x2={W - kanan} y1={y(k.nilai)} y2={y(k.nilai)} stroke="#EADBCF" strokeDasharray="4 4" />
          <text x={0} y={y(k.nilai) + 4} fontSize="14" fill="#6E5E60">
            {k.label}
          </text>
        </g>
      ))}
      <polyline points={garis} fill="none" stroke="#C8295A" strokeWidth="3" strokeLinejoin="round" />
      {titik.map((s, i) => (
        <g key={s.id}>
          <image href={emotikon(s.ketenangan!)} x={x(i) - 13} y={y(s.ketenangan!) - 13} width="26" height="26" />
          <text x={x(i)} y={H - 10} fontSize="14" fill="#6E5E60" textAnchor="middle">
            {formatTanggalPendek(tanggalWIB(s.mulai))}
          </text>
        </g>
      ))}
    </svg>
  );
}
