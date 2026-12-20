import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, Gambar, Kartu, JudulKartu, StatusPill } from "@/components/ui";
import { TabelResponden, bacaParam } from "@/components/tabel-responden";
import { dataPanel } from "@/lib/admin";
import { emotikon, inisial, nomorWa, namaPanggilan, TARGET_SESI } from "@/lib/program";
import { STATUS_KELAS, STATUS_LABEL } from "@/lib/rekap";

export const metadata: Metadata = { title: "Dashboard · Admin Mindful Breathing Exercise" };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string; hal?: string }>;
}) {
  const { baris, perMinggu, mingguBerjalan } = await dataPanel();
  const { q, filter, halaman } = bacaParam(await searchParams);

  const aktif = baris.filter((b) => b.r.status !== "selesai");
  const totalTuntas = baris.reduce((n, b) => n + b.r.sesiTuntas, 0);
  const denganVideo = baris.filter((b) => b.r.jumlahSesiVideo > 0);
  const totalVideo = denganVideo.reduce((n, b) => n + b.r.jumlahSesiVideo, 0);
  const rataVideo = totalVideo
    ? Math.round(denganVideo.reduce((n, b) => n + b.r.rataKetuntasan * b.r.jumlahSesiVideo, 0) / totalVideo)
    : 0;
  const belumTarget = aktif.filter((b) => b.r.tuntasMingguIni < TARGET_SESI.perMinggu).length;
  const perhatian = baris
    .filter((b) => b.r.status === "perhatian" || b.r.status === "pengingat")
    .sort((a, b) => (a.r.status === "perhatian" ? -1 : 0) - (b.r.status === "perhatian" ? -1 : 0))
    .slice(0, 4);
  const jumlahPerhatian = baris.filter((b) => b.r.status === "perhatian" || b.r.status === "pengingat").length;

  const stat = [
    { label: "Responden aktif", nilai: aktif.length, satuan: "orang", ket: "Kelompok intervensi" },
    {
      label: "Sesi tuntas",
      nilai: totalTuntas,
      satuan: "sesi",
      ket: `Rata-rata ${baris.length ? (totalTuntas / baris.length).toFixed(1).replace(".", ",") : 0} per responden`,
    },
    { label: "Rata-rata ketuntasan video", nilai: rataVideo, satuan: "%", ket: "Dari semua sesi yang dibuka" },
    {
      label: "Belum capai target minggu ini",
      nilai: belumTarget,
      satuan: "orang",
      ket: "Target minimal 2–3 sesi/minggu",
      merah: true,
    },
  ];

  const maks = Math.max(1, ...perMinggu);

  return (
    <main className="flex flex-col gap-[18px] px-5 pt-8 pb-16 sm:px-16 lg:pt-11">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex flex-1 flex-col gap-[6px]">
          <h1 className="text-[28px] leading-[1.1] font-extrabold text-plum sm:text-[32px]">Dashboard pemantauan</h1>
          <p className="text-[16px] leading-[1.5] text-soft">
            Periode intervensi 4 minggu · data masuk setiap pasien membuka video dan menyimpan e-Diary.
          </p>
        </div>
        <ButtonLink href="/admin/unduh" varian="outline" prefetch={false}>
          Unduh data (Excel)
        </ButtonLink>
      </div>

      <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-4">
        {stat.map((s) => (
          <Kartu key={s.label} className="flex flex-col gap-1">
            <p className="text-[14px] leading-[1.4] font-semibold text-soft">{s.label}</p>
            <p className="flex items-baseline gap-2">
              <span className={`text-[40px] leading-[1.1] font-extrabold ${s.merah ? "text-berry" : "text-plum"}`}>
                {s.nilai}
              </span>
              <span className="text-[16px] font-semibold text-ink">{s.satuan}</span>
            </p>
            <p className="text-[13px] leading-[1.4] text-soft">{s.ket}</p>
          </Kartu>
        ))}
      </div>

      <div className="flex flex-col gap-[18px] lg:flex-row">
        <Kartu className="flex flex-col gap-4 lg:w-[460px] lg:shrink-0">
          <JudulKartu>Sesi tuntas per minggu</JudulKartu>
          <div className="flex h-[200px] items-end justify-around gap-4 border-b border-line px-2">
            {perMinggu.map((n, i) => {
              const w = i + 1;
              const kelas = w < mingguBerjalan ? "bg-berry" : w === mingguBerjalan ? "bg-mustard" : "";
              return (
                <div key={w} className="flex flex-col items-center gap-2">
                  <span className="text-[14px] font-bold text-plum">{w <= mingguBerjalan ? n : ""}</span>
                  {w <= mingguBerjalan ? (
                    <div
                      className={`w-[56px] rounded-t-[8px] ${kelas}`}
                      style={{ height: `${Math.max(4, (n / maks) * 150)}px` }}
                    />
                  ) : (
                    <div className="h-[2px] w-[56px] bg-line" />
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex justify-around text-[13px] font-semibold text-soft">
            {perMinggu.map((_, i) => (
              <span key={i} className="w-[56px] text-center">
                Minggu {i + 1}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-4 text-[12px] text-soft">
            <span className="flex items-center gap-[6px]">
              <span className="size-3 rounded-[4px] bg-berry" /> Selesai
            </span>
            <span className="flex items-center gap-[6px]">
              <span className="size-3 rounded-[4px] bg-mustard" /> Minggu berjalan
            </span>
          </div>
        </Kartu>

        <Kartu className="flex flex-1 flex-col">
          <div className="flex items-center gap-3 pb-2">
            <JudulKartu className="flex-1">Perlu perhatian</JudulKartu>
            <StatusPill kelas="bg-blush text-berry">{jumlahPerhatian} orang</StatusPill>
          </div>
          {perhatian.length === 0 && (
            <p className="py-4 text-[14px] text-soft">Semua responden sesuai target.</p>
          )}
          {perhatian.map(({ profil, r }, i) => {
            const pesan = `Halo Ibu ${namaPanggilan(profil.nama)}, ini dari peneliti Mindful Breathing Exercise. Bagaimana kabar Ibu? Jangan lupa latihan napas hari ini ya.`;
            const wa = nomorWa(profil.whatsapp);
            return (
              <div key={profil.id} className={`flex items-center gap-3 py-3 ${i ? "border-t border-line" : ""}`}>
                {r.status === "perhatian" && r.ketenanganTerakhir ? (
                  <Gambar src={emotikon(r.ketenanganTerakhir)} size={34} />
                ) : (
                  <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-peach text-[13px] font-bold text-plum">
                    {inisial(profil.nama)}
                  </span>
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/admin/responden/${profil.id}`} className="text-[15px] font-bold text-ink hover:underline">
                      {profil.nama}
                    </Link>
                    <StatusPill kelas={STATUS_KELAS[r.status]}>{STATUS_LABEL[r.status]}</StatusPill>
                  </div>
                  <p className="text-[13px] leading-[1.4] text-soft">{r.alasan}</p>
                </div>
                {wa && (
                  <a
                    href={`https://wa.me/${wa}?text=${encodeURIComponent(pesan)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex shrink-0 items-center gap-2 rounded-full border-[1.5px] border-leaf bg-card px-3 py-[7px] text-[13px] font-bold text-leaf"
                  >
                    <Gambar src="/figma/ikon-wa-kecil.svg" size={18} />
                    Hubungi
                  </a>
                )}
              </div>
            );
          })}
        </Kartu>
      </div>

      <TabelResponden
        baris={baris}
        basePath="/admin/dashboard"
        q={q}
        filter={filter}
        halaman={halaman}
        perHalaman={6}
      />
    </main>
  );
}
