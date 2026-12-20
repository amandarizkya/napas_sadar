/* Perhitungan kepatuhan & status responden. Murni (tanpa akses database). */
import {
  BATAS_TUNTAS,
  MINGGU_PROGRAM,
  TARGET_SESI,
  hariIni,
  labelKetenangan,
  mingguKe,
  selisihHari,
  tanggalWIB,
  type Jenis,
} from "@/lib/program";

export type Profil = {
  id: string;
  nama: string;
  kode_responden: string | null;
  whatsapp: string | null;
  tanggal_lahir: string | null;
  role: "pasien" | "admin";
  kelompok: string;
  mulai_program: string;
  pss_pre: number | null;
  pss_post: number | null;
  cope_pre: number | null;
  cope_post: number | null;
};

export type Sesi = {
  id: number;
  user_id: string;
  jenis: Jenis;
  mulai: string;
  akses_terakhir: string;
  posisi_detik: number;
  ditonton_detik: number;
  ketuntasan: number;
  selesai_latihan: boolean;
  ketenangan: number | null;
  catatan: string | null;
  diary_pada: string | null;
};

/** Sesi dihitung tuntas bila video ≥ 80% dan e-Diary dikonfirmasi. */
export function tuntas(s: Sesi) {
  return s.jenis !== "mini" && s.ketuntasan >= BATAS_TUNTAS && s.selesai_latihan;
}

export type Status = "sesuai" | "pengingat" | "perhatian" | "selesai";

export const STATUS_LABEL: Record<Status, string> = {
  sesuai: "Sesuai target",
  pengingat: "Perlu pengingat",
  perhatian: "Perlu perhatian",
  selesai: "Selesai program",
};

export const STATUS_KELAS: Record<Status, string> = {
  sesuai: "bg-leaf text-white",
  pengingat: "bg-mustard text-on-mustard",
  perhatian: "bg-berry text-white",
  selesai: "bg-peach text-plum",
};

export type Ringkasan = {
  minggu: number; // minggu program saat ini (1–4, >4 = selesai)
  sesiTuntas: number;
  tuntasMingguIni: number;
  rataKetuntasan: number; // % dari sesi video (bukan mini)
  jumlahSesiVideo: number;
  jumlahMini: number;
  miniTerakhir: string | null;
  ketenanganTerakhir: number | null;
  aksesTerakhir: string | null;
  status: Status;
  alasan: string;
};

export function ringkas(profil: Profil, sesi: Sesi[], now = new Date()): Ringkasan {
  const hari = hariIni(now);
  const minggu = Math.max(1, mingguKe(profil.mulai_program, hari));
  const urut = [...sesi].sort((a, b) => b.mulai.localeCompare(a.mulai));
  const video = urut.filter((s) => s.jenis !== "mini");
  const mini = urut.filter((s) => s.jenis === "mini");
  const sesiTuntas = video.filter(tuntas).length;
  const tuntasMingguIni = video.filter(
    (s) => tuntas(s) && mingguKe(profil.mulai_program, tanggalWIB(s.mulai)) === minggu,
  ).length;
  const rataKetuntasan = video.length
    ? Math.round(video.reduce((n, s) => n + s.ketuntasan, 0) / video.length)
    : 0;
  const diary = urut.filter((s) => s.ketenangan != null);
  const aksesTerakhir = urut[0]?.akses_terakhir ?? null;

  let status: Status = "sesuai";
  let alasan = "Latihan berjalan sesuai target.";
  const hariSejakAkses = aksesTerakhir
    ? selisihHari(tanggalWIB(aksesTerakhir), hari)
    : selisihHari(profil.mulai_program, hari);
  const hariDalamMinggu = selisihHari(profil.mulai_program, hari) - (minggu - 1) * 7 + 1;
  const duaVideo = video.slice(0, 2);

  if (minggu > MINGGU_PROGRAM) {
    status = "selesai";
    alasan = `Program 4 minggu selesai dengan ${sesiTuntas} sesi tuntas.`;
  } else if (diary.length >= 2 && diary[0]!.ketenangan === 1 && diary[1]!.ketenangan === 1) {
    status = "perhatian";
    const catatan = diary.find((d) => d.catatan)?.catatan;
    alasan = `Memilih "${labelKetenangan(1)}" pada 2 sesi terakhir.${catatan ? ` Catatan: "${catatan}".` : ""}`;
  } else if (hariSejakAkses >= 5) {
    status = "pengingat";
    alasan = aksesTerakhir
      ? `Belum latihan ${hariSejakAkses} hari. Baru ${tuntasMingguIni} sesi minggu ini.`
      : `Belum pernah latihan sejak terdaftar ${hariSejakAkses} hari lalu.`;
  } else if (duaVideo.length === 2 && duaVideo.every((s) => s.ketuntasan < 50)) {
    status = "pengingat";
    alasan = `Menghentikan video di ${Math.max(...duaVideo.map((s) => s.ketuntasan))}% pada 2 sesi terakhir.`;
  } else if (hariDalamMinggu >= 5 && tuntasMingguIni < TARGET_SESI.perMinggu) {
    status = "pengingat";
    alasan = `Baru ${tuntasMingguIni} sesi tuntas minggu ini (target 2–3).`;
  }

  return {
    minggu,
    sesiTuntas,
    tuntasMingguIni,
    rataKetuntasan,
    jumlahSesiVideo: video.length,
    jumlahMini: mini.length,
    miniTerakhir: mini[0]?.mulai ?? null,
    ketenanganTerakhir: diary[0]?.ketenangan ?? null,
    aksesTerakhir,
    status,
    alasan,
  };
}

/** Sesi terbaru (video) yang e-Diary-nya belum diisi. */
export function sesiBelumDiary(sesi: Sesi[]) {
  return [...sesi]
    .filter((s) => s.jenis !== "mini" && s.diary_pada == null)
    .sort((a, b) => b.mulai.localeCompare(a.mulai))[0];
}

export function kategoriPss(skor: number) {
  if (skor <= 13) return { label: "Ringan", kelas: "bg-leaf text-white" };
  if (skor <= 26) return { label: "Sedang", kelas: "bg-mustard text-on-mustard" };
  return { label: "Berat", kelas: "bg-berry text-white" };
}

export function kategoriCope(skor: number) {
  return skor >= 52.5
    ? { label: "Adaptif", kelas: "bg-leaf text-white" }
    : { label: "Maladaptif", kelas: "bg-berry text-white" };
}
