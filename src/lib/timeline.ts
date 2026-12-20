/* Isi video panduan 5 menit (Figma 02 · Isi video) dan logika penanda tempo napas. */

export type Pola = { tarik: number; tahan: number; embus: number };

export const POLA_STANDAR: Pola = { tarik: 4, tahan: 2, embus: 6 };
export const POLA_PROGRESIF: Pola = { tarik: 4, tahan: 7, embus: 8 };
export const POLA_LEMBUT: Pola = { tarik: 4, tahan: 0, embus: 6 };

export type Segmen = {
  mulai: number;
  selesai: number;
  step: 0 | 1 | 2 | 3 | 4; // 0 = pembukaan/penutup (tidak ada step aktif)
  bab: string; // label di pojok video
  judulIsi: string; // baris di daftar "Isi video"
  /** Siklus napas yang dipandu di segmen ini. */
  siklus?: { pola: "standar" | "progresif"; jumlah: number; mulaiSiklus: number; awal: number };
  teks: { pada: number; isi: string }[]; // subtitle (detik relatif dari awal video)
};

export const SEGMEN: Segmen[] = [
  {
    mulai: 0,
    selesai: 35,
    step: 0,
    bab: "Pembukaan",
    judulIsi: "Pembukaan & cek persiapan",
    teks: [
      { pada: 0, isi: "Selamat datang di latihan Mindful Breathing Exercise." },
      { pada: 8, isi: "Pastikan Anda berada di tempat yang tenang dan nyaman." },
      { pada: 18, isi: "Siapkan diri selama lima menit untuk diri Anda sendiri." },
      { pada: 27, isi: "Bila sudah siap, mari kita mulai." },
    ],
  },
  {
    mulai: 35,
    selesai: 75,
    step: 1,
    bab: "Tahap 1 · Posisi & kesadaran tubuh",
    judulIsi: "Tahap 1 · Posisi & kesadaran tubuh",
    teks: [
      { pada: 35, isi: "Duduk tegak santai, telapak kaki menapak lantai." },
      { pada: 43, isi: "Pejamkan mata perlahan, atau tatap lembut layar ini." },
      { pada: 51, isi: "Lemaskan otot wajah, bahu, dan leher." },
      { pada: 58, isi: "Letakkan satu telapak tangan di dada, satu di perut." },
      { pada: 66, isi: "Tarik dua sampai tiga napas alami. Rasakan perut bergerak." },
    ],
  },
  {
    mulai: 75,
    selesai: 147,
    step: 2,
    bab: "Tahap 2a · Pola standar 4 : 2 : 6",
    judulIsi: "Tahap 2a · Pola standar 4 : 2 : 6, 4 siklus",
    siklus: { pola: "standar", jumlah: 4, mulaiSiklus: 1, awal: 99 },
    teks: [
      { pada: 75, isi: "Sekarang kita berlatih pernapasan diafragma." },
      { pada: 83, isi: "Tarik lewat hidung empat hitungan, tahan dua, embuskan enam." },
      { pada: 91, isi: "Ikuti lingkaran: membesar saat menarik, mengecil saat mengembuskan." },
    ],
  },
  {
    mulai: 147,
    selesai: 235,
    step: 3,
    bab: "Tahap 2b & 3 · Pola progresif 4 : 7 : 8",
    judulIsi: "Tahap 2b & 3 · Pola progresif 4 : 7 : 8, 4 siklus & sikap mindful",
    siklus: { pola: "progresif", jumlah: 4, mulaiSiklus: 5, awal: 159 },
    teks: [
      { pada: 147, isi: "Bila nyaman, kita lanjutkan ke pola progresif: tarik 4, tahan 7, embus 8." },
      { pada: 175, isi: "Pusatkan perhatian pada udara yang masuk dan keluar." },
      { pada: 195, isi: "Bila muncul pikiran cemas, sadari saja bagai awan yang lewat." },
      { pada: 215, isi: "Tidak perlu dilawan. Kembalikan fokus dengan lembut ke napas." },
    ],
  },
  {
    mulai: 235,
    selesai: 275,
    step: 4,
    bab: "Tahap 4 · Pendinginan & e-Diary",
    judulIsi: "Tahap 4 · Pendinginan & panduan e-Diary",
    teks: [
      { pada: 235, isi: "Lepaskan hitungan. Biarkan napas kembali ke irama alami." },
      { pada: 248, isi: "Gerakkan perlahan jari-jari tangan dan kaki, lalu buka mata perlahan." },
      { pada: 262, isi: "Setelah ini, isi e-Diary: seberapa tenang Anda sekarang?" },
    ],
  },
  {
    mulai: 275,
    selesai: 300,
    step: 4,
    bab: "Penutup",
    judulIsi: "Penutup · jadwal rutin, mini-practice, keamanan",
    teks: [
      { pada: 275, isi: "Latih napas ini 2 sampai 3 kali seminggu selama empat minggu." },
      { pada: 284, isi: "Saat cemas mendadak, pakai mini-practice 30 sampai 60 detik." },
      { pada: 292, isi: "Bila pusing atau sesak, berhenti dan bernapas biasa. Terima kasih." },
    ],
  },
];

export function segmenPada(t: number) {
  return SEGMEN.find((s) => t >= s.mulai && t < s.selesai) ?? SEGMEN[SEGMEN.length - 1]!;
}

export type Fase = "tarik" | "tahan" | "embus" | "istirahat";

export type KeadaanNapas = {
  fase: Fase;
  sisa: number; // detik tersisa di fase ini (dibulatkan ke atas)
  progres: number; // 0..1 di dalam fase
  siklus?: number; // nomor siklus (1–8)
  pola?: Pola;
};

/** Hitung fase napas pada detik ke-t video, sesuai pola yang dipilih. */
export function napasPada(t: number, lembut: boolean): KeadaanNapas {
  const seg = segmenPada(t);
  if (!seg.siklus || t < seg.siklus.awal) {
    // Napas alami pelan (±10 detik per siklus) untuk visual saja.
    const p = (t % 10) / 10;
    return { fase: p < 0.4 ? "tarik" : "embus", sisa: 0, progres: p < 0.4 ? p / 0.4 : (p - 0.4) / 0.6 };
  }
  const pola = lembut ? POLA_LEMBUT : seg.siklus.pola === "standar" ? POLA_STANDAR : POLA_PROGRESIF;
  const panjang = pola.tarik + pola.tahan + pola.embus;
  const rel = t - seg.siklus.awal;
  const ke = Math.floor(rel / panjang);
  if (ke >= seg.siklus.jumlah) return { fase: "istirahat", sisa: 0, progres: 0 };
  const dalam = rel - ke * panjang;
  const siklus = seg.siklus.mulaiSiklus + ke;
  if (dalam < pola.tarik)
    return { fase: "tarik", sisa: Math.ceil(pola.tarik - dalam), progres: dalam / pola.tarik, siklus, pola };
  if (dalam < pola.tarik + pola.tahan)
    return {
      fase: "tahan",
      sisa: Math.ceil(pola.tarik + pola.tahan - dalam),
      progres: (dalam - pola.tarik) / pola.tahan,
      siklus,
      pola,
    };
  const e = dalam - pola.tarik - pola.tahan;
  return { fase: "embus", sisa: Math.ceil(pola.embus - e), progres: e / pola.embus, siklus, pola };
}

/** Skala lingkaran penanda tempo (0.72 kecil … 1 besar). */
export function skalaNapas(k: KeadaanNapas) {
  const kecil = 0.72;
  if (k.fase === "tarik") return kecil + (1 - kecil) * easing(k.progres);
  if (k.fase === "tahan") return 1;
  if (k.fase === "embus") return 1 - (1 - kecil) * easing(k.progres);
  return kecil;
}

function easing(x: number) {
  return 0.5 - Math.cos(Math.PI * Math.min(1, Math.max(0, x))) / 2;
}

export function teksPada(t: number) {
  const seg = segmenPada(t);
  let isi = "";
  for (const baris of seg.teks) if (t >= baris.pada) isi = baris.isi;
  const k = napasPada(t, false);
  if (seg.siklus && t >= seg.siklus.awal && k.fase !== "istirahat") {
    return null; // subtitle diganti aba-aba napas (lihat pemutar)
  }
  return isi;
}
