/* Aturan program Mindful Breathing Exercise dan pembantu tanggal (WIB).
   Aman dipakai di server maupun browser. */

export const ZONA = "Asia/Jakarta";
export const DURASI_VIDEO = 300; // 5 menit
export const DURASI_MINI = 40; // mini-practice: 4 siklus pola lembut 4 : 6
export const MINGGU_PROGRAM = 4;
export const TARGET_SESI = { min: 8, max: 12, minimal: 4, perMinggu: 2 };
export const BATAS_TUNTAS = 80; // video ≥ 80% + e-Diary dikonfirmasi

export type Jenis = "standar" | "progresif" | "lembut" | "mini";

export const JENIS_LABEL: Record<Jenis, string> = {
  standar: "Standar 4 : 2 : 6",
  progresif: "Progresif 4 : 7 : 8",
  lembut: "Lembut 4 : 6",
  mini: "Mini-practice",
};

export const JENIS_LABEL_ADMIN: Record<Jenis, string> = {
  standar: "Pola standar",
  progresif: "Pola progresif",
  lembut: "Pola lembut",
  mini: "Mini-practice",
};

export const KETENANGAN = [
  { nilai: 1, label: "Masih tegang" },
  { nilai: 2, label: "Agak tegang" },
  { nilai: 3, label: "Biasa saja" },
  { nilai: 4, label: "Tenang" },
  { nilai: 5, label: "Sangat tenang" },
] as const;

export function labelKetenangan(n: number | null | undefined) {
  return KETENANGAN.find((k) => k.nilai === n)?.label ?? "";
}

export function emotikon(n: number) {
  return `/figma/emo-${n}.svg`;
}

/* ---------- Tanggal (selalu WIB) ---------- */

/** Tanggal hari ini di WIB, format YYYY-MM-DD. */
export function hariIni(now = new Date()) {
  return tanggalWIB(now);
}

export function tanggalWIB(d: Date | string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(d));
}

export function tambahHari(tanggal: string, n: number) {
  const d = new Date(`${tanggal}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function selisihHari(dari: string, ke: string) {
  return Math.round(
    (Date.parse(`${ke}T00:00:00Z`) - Date.parse(`${dari}T00:00:00Z`)) / 86_400_000,
  );
}

const HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** "Sab, 5 Des 2026" dari YYYY-MM-DD. */
export function formatTanggal(tanggal: string, denganHari = true) {
  const d = new Date(`${tanggal}T00:00:00Z`);
  const isi = `${d.getUTCDate()} ${BULAN[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  return denganHari ? `${HARI[d.getUTCDay()]}, ${isi}` : isi;
}

/** "5 Des" dari YYYY-MM-DD. */
export function formatTanggalPendek(tanggal: string) {
  const d = new Date(`${tanggal}T00:00:00Z`);
  return `${d.getUTCDate()} ${BULAN[d.getUTCMonth()]}`;
}

/** "05.49" dari timestamp. */
export function formatJam(waktu: string | Date) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: ZONA,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(new Date(waktu))
    .replace(":", ".");
}

/** "Hari ini, 05.49" / "Kemarin, 19.10" / "5 hari lalu". */
export function formatAkses(waktu: string | null, now = new Date()) {
  if (!waktu) return "Belum pernah";
  const hari = selisihHari(tanggalWIB(waktu), hariIni(now));
  if (hari <= 0) return `Hari ini, ${formatJam(waktu)}`;
  if (hari === 1) return `Kemarin, ${formatJam(waktu)}`;
  return `${hari} hari lalu`;
}

/** Minggu program ke-n (1…) untuk sebuah tanggal; 0 bila sebelum mulai. */
export function mingguKe(mulai: string, tanggal: string) {
  const h = selisihHari(mulai, tanggal);
  return h < 0 ? 0 : Math.floor(h / 7) + 1;
}

export function formatDurasi(detik: number) {
  const m = Math.floor(detik / 60);
  const s = Math.floor(detik % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatTelepon(no: string | null | undefined) {
  if (!no) return "–";
  const d = no.replace(/\D/g, "").replace(/^62/, "0");
  return d.replace(/^(\d{4})(\d{4})(\d+)$/, "$1-$2-$3");
}

/** Nomor untuk tautan wa.me (62…). */
export function nomorWa(no: string | null | undefined) {
  if (!no) return "";
  return no.replace(/\D/g, "").replace(/^0/, "62");
}

export function inisial(nama: string) {
  return nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0]!.toUpperCase())
    .join("");
}

export function namaPanggilan(nama: string) {
  return nama.trim().split(/\s+/)[0] ?? nama;
}
