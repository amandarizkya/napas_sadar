import Link from "next/link";
import { Gambar, StatusPill } from "@/components/ui";
import { MINGGU_PROGRAM, TARGET_SESI, emotikon, formatAkses, formatTelepon, labelKetenangan } from "@/lib/program";
import { STATUS_KELAS, STATUS_LABEL, type Profil, type Ringkasan } from "@/lib/rekap";

export type Baris = { profil: Profil; r: Ringkasan };
export type Filter = "semua" | "pengingat" | "perhatian";

export function saring(baris: Baris[], q: string, filter: Filter) {
  const kata = q.trim().toLowerCase();
  const angka = kata.replace(/\D/g, "");
  return baris.filter(({ profil, r }) => {
    if (filter !== "semua" && r.status !== filter) return false;
    if (!kata) return true;
    return (
      profil.nama.toLowerCase().includes(kata) ||
      (angka.length >= 3 && (profil.whatsapp ?? "").replace(/\D/g, "").includes(angka)) ||
      (profil.kode_responden ?? "").toLowerCase().includes(kata)
    );
  });
}

/* "Daftar responden" (Figma 52:265): cari, filter, tabel, halaman. */
export function TabelResponden({
  baris,
  basePath,
  q,
  filter,
  halaman,
  perHalaman,
}: {
  baris: Baris[];
  basePath: string;
  q: string;
  filter: Filter;
  halaman: number;
  perHalaman: number;
}) {
  const hasil = saring(baris, q, filter);
  const totalHalaman = Math.max(1, Math.ceil(hasil.length / perHalaman));
  const hal = Math.min(Math.max(1, halaman), totalHalaman);
  const tampil = hasil.slice((hal - 1) * perHalaman, hal * perHalaman);
  const jumlah = (f: Filter) => saring(baris, q, f).length;
  const url = (p: Record<string, string | number>) => {
    const s = new URLSearchParams();
    const isi = { q, filter, hal, ...p };
    if (isi.q) s.set("q", String(isi.q));
    if (isi.filter !== "semua") s.set("filter", String(isi.filter));
    if (Number(isi.hal) > 1) s.set("hal", String(isi.hal));
    const str = s.toString();
    return `${basePath}${str ? `?${str}` : ""}#daftar`;
  };
  const filterList: { k: Filter; label: string }[] = [
    { k: "semua", label: "Semua" },
    { k: "pengingat", label: "Perlu pengingat" },
    { k: "perhatian", label: "Perlu perhatian" },
  ];

  return (
    <section
      id="daftar"
      className="flex scroll-mt-6 flex-col gap-4 rounded-[20px] border border-line bg-card p-5 shadow-kartu"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <h2 className="flex-1 text-[18px] leading-[1.2] font-bold text-plum">Daftar responden</h2>
        <form action={basePath} className="relative flex lg:w-[300px]">
          {filter !== "semua" && <input type="hidden" name="filter" value={filter} />}
          <Gambar src="/figma/ikon-cari.svg" size={18} className="absolute top-1/2 left-3 -translate-y-1/2" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Cari nama atau nomor telepon"
            aria-label="Cari responden"
            className="w-full rounded-full border-[1.5px] border-line bg-bg py-[9px] pr-4 pl-9 text-[14px] text-ink outline-none placeholder:text-soft focus:border-berry"
          />
        </form>
        <div className="flex flex-wrap gap-2">
          {filterList.map((f) => (
            <Link
              key={f.k}
              href={url({ filter: f.k, hal: 1 })}
              className={`rounded-full px-[14px] py-[7px] text-[13px] font-semibold whitespace-nowrap ${
                filter === f.k ? "bg-band text-white" : "border border-line bg-bg text-ink hover:border-plum"
              }`}
            >
              {f.label} {jumlah(f.k)}
            </Link>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1080px] text-left text-[14px] leading-[1.4]">
          <thead>
            <tr className="bg-bg text-[12px] font-bold text-soft">
              <th className="rounded-l-[12px] px-3 py-[10px]">Nama</th>
              <th className="px-3 py-[10px]">No. telepon</th>
              <th className="px-3 py-[10px]">Minggu</th>
              <th className="px-3 py-[10px]">Sesi tuntas</th>
              <th className="px-3 py-[10px]">Minggu ini</th>
              <th className="px-3 py-[10px]">Ketuntasan video</th>
              <th className="px-3 py-[10px]">Ketenangan terakhir</th>
              <th className="px-3 py-[10px]">Akses terakhir</th>
              <th className="px-3 py-[10px]">Status</th>
              <th className="rounded-r-[12px] px-3 py-[10px]">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {tampil.length === 0 && (
              <tr>
                <td colSpan={10} className="px-3 py-6 text-center text-soft">
                  Tidak ada responden yang cocok.
                </td>
              </tr>
            )}
            {tampil.map(({ profil, r }) => {
              const kurang = r.sesiTuntas < Math.min(TARGET_SESI.min, (r.minggu - 1) * TARGET_SESI.perMinggu);
              return (
                <tr key={profil.id} className="border-b border-line last:border-0">
                  <td className="px-3 py-3 font-semibold text-ink">{profil.nama}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-ink">{formatTelepon(profil.whatsapp)}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-ink">
                    {Math.min(r.minggu, MINGGU_PROGRAM)} / {MINGGU_PROGRAM}
                  </td>
                  <td className={`px-3 py-3 font-bold whitespace-nowrap ${kurang ? "text-berry" : "text-ink"}`}>
                    {r.sesiTuntas} / {TARGET_SESI.min}
                  </td>
                  <td className="px-3 py-3 text-ink">{r.tuntasMingguIni}</td>
                  <td className="px-3 py-3 text-ink">{r.jumlahSesiVideo ? `${r.rataKetuntasan}%` : "–"}</td>
                  <td className="px-3 py-3">
                    {r.ketenanganTerakhir ? (
                      <span className="flex items-center gap-2 whitespace-nowrap text-ink">
                        <Gambar src={emotikon(r.ketenanganTerakhir)} size={22} />
                        {labelKetenangan(r.ketenanganTerakhir)}
                      </span>
                    ) : (
                      <span className="text-soft">–</span>
                    )}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-ink">{formatAkses(r.aksesTerakhir)}</td>
                  <td className="px-3 py-3">
                    <StatusPill kelas={STATUS_KELAS[r.status]}>{STATUS_LABEL[r.status]}</StatusPill>
                  </td>
                  <td className="px-3 py-3">
                    <Link href={`/admin/responden/${profil.id}`} className="font-bold text-berry underline">
                      Detail
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-soft">
        <span>
          Menampilkan {tampil.length} dari {hasil.length} responden
        </span>
        <span className="flex items-center gap-3">
          {hal > 1 && (
            <Link href={url({ hal: hal - 1 })} className="font-bold text-berry">
              ‹
            </Link>
          )}
          Halaman {hal} dari {totalHalaman}
          {hal < totalHalaman && (
            <Link href={url({ hal: hal + 1 })} className="font-bold text-berry" aria-label="Halaman berikutnya">
              ›
            </Link>
          )}
        </span>
      </div>
    </section>
  );
}

export function bacaParam(sp: { q?: string; filter?: string; hal?: string }) {
  const filter: Filter = sp.filter === "pengingat" || sp.filter === "perhatian" ? sp.filter : "semua";
  return { q: (sp.q ?? "").slice(0, 80), filter, halaman: Number(sp.hal) || 1 };
}
