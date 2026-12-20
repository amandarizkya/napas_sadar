import "server-only";
import { hariIni, tambahHari, type Jenis } from "@/lib/program";
import type { Profil, Sesi } from "@/lib/rekap";

/*
 * Data contoh untuk melihat tampilan TANPA Supabase.
 * Hanya aktif saat `npm run dev` dan .env.local berisi MBE_DEMO=1. Tidak pernah aktif di Vercel.
 */
export function demoAktif() {
  return process.env.NODE_ENV === "development" && process.env.MBE_DEMO === "1";
}

export const DEMO_ID = "00000000-0000-0000-0000-000000000001";

function profil(id: string, nama: string, wa: string, mulaiLalu: number, extra: Partial<Profil> = {}): Profil {
  return {
    id,
    nama,
    kode_responden: `MBE-${10000 + Number(id.slice(-4))}`,
    whatsapp: wa,
    tanggal_lahir: "1978-05-14",
    role: "pasien",
    kelompok: "intervensi",
    mulai_program: tambahHari(hariIni(), -mulaiLalu),
    pss_pre: null,
    pss_post: null,
    cope_pre: null,
    cope_post: null,
    ...extra,
  };
}

let nomor = 1;
function sesi(
  user: string,
  lalu: number,
  jam: string,
  jenis: Jenis,
  ketuntasan: number,
  selesai: boolean | null,
  ketenangan: number | null = null,
  catatan: string | null = null,
): Sesi {
  const tgl = tambahHari(hariIni(), -lalu);
  const mulai = new Date(`${tgl}T${jam}:00+07:00`);
  const durasi = jenis === "mini" ? 60 : Math.round((ketuntasan / 100) * 300) + 360;
  return {
    id: nomor++,
    user_id: user,
    jenis,
    mulai: mulai.toISOString(),
    akses_terakhir: new Date(mulai.getTime() + durasi * 1000).toISOString(),
    posisi_detik: Math.round((ketuntasan / 100) * 300),
    ditonton_detik: Math.round((ketuntasan / 100) * 300),
    ketuntasan,
    selesai_latihan: !!selesai,
    ketenangan,
    catatan,
    diary_pada: selesai === null ? null : mulai.toISOString(),
  };
}

const ORANG: [string, string, number][] = [
  ["Sari Wulandari", "081234567890", 9],
  ["Rina Astuti", "081322114589", 16],
  ["Dewi Kurniasih", "085710223344", 10],
  ["Siti Maryam", "082177881200", 17],
  ["Endang Lestari", "087855669012", 18],
  ["Yuni Rahayu", "081933447788", 3],
  ["Tri Handayani", "081255667788", 12],
  ["Wahyuni Sari", "085211223344", 15],
  ["Lestari Ningsih", "081377889900", 8],
  ["Kartini Putri", "082233445566", 20],
  ["Nur Aini", "087712345678", 6],
  ["Ratna Dewi", "081598765432", 13],
];

let cache: { profil: Profil[]; sesi: Sesi[] } | null = null;

export function demoData() {
  if (cache && cache.profil[0]!.mulai_program === tambahHari(hariIni(), -ORANG[0]![2])) return cache;
  nomor = 1;
  const profilList = ORANG.map(([nama, wa, lalu], i) =>
    profil(`00000000-0000-0000-0000-${String(i + 1).padStart(12, "0")}`, nama, wa, lalu, i === 0
      ? { pss_pre: 24, cope_pre: 49 }
      : { pss_pre: 14 + ((i * 7) % 18), cope_pre: 44 + ((i * 5) % 20) }),
  );
  const id = (i: number) => profilList[i]!.id;
  const s: Sesi[] = [
    // Sari Wulandari: sama dengan contoh di desain
    sesi(id(0), 9, "05:49", "standar", 100, true, 3, "Masih agak kaku, tapi napas lebih teratur."),
    sesi(id(0), 7, "05:49", "standar", 100, true, 4, null),
    sesi(id(0), 5, "08:13", "standar", 62, true, 3, "Terpotong karena ada tamu."),
    sesi(id(0), 3, "05:49", "mini", 100, null),
    sesi(id(0), 2, "05:49", "progresif", 100, true, 5, "Lebih rileks menjelang kemoterapi besok."),
    sesi(id(0), 0, "05:49", "standar", 100, null),
    // Rina Astuti: perlu perhatian
    sesi(id(1), 14, "19:10", "standar", 100, true, 3),
    sesi(id(1), 12, "19:00", "standar", 95, true, 4),
    sesi(id(1), 9, "19:05", "progresif", 100, true, 3),
    sesi(id(1), 7, "19:10", "progresif", 90, true, 2),
    sesi(id(1), 3, "19:10", "progresif", 92, true, 1, "cemas menjelang kemoterapi"),
    sesi(id(1), 1, "19:10", "progresif", 95, true, 1),
    // Dewi Kurniasih: belum latihan 5 hari
    sesi(id(2), 9, "06:00", "standar", 100, true, 3),
    sesi(id(2), 5, "06:10", "standar", 56, true, 3),
    // Siti Maryam: berhenti di 30%
    sesi(id(3), 16, "06:30", "standar", 100, true, 3),
    sesi(id(3), 14, "06:30", "standar", 100, true, 3),
    sesi(id(3), 10, "06:30", "progresif", 100, true, 4),
    sesi(id(3), 8, "06:30", "progresif", 90, true, 3),
    sesi(id(3), 3, "06:30", "standar", 30, false, 2),
    sesi(id(3), 1, "06:30", "standar", 30, false, 2),
    // Endang Lestari: rajin
    ...[17, 15, 13, 11, 9, 7, 4, 2, 0].map((l, i) =>
      sesi(id(4), l, "07:15", i > 3 ? "progresif" : "standar", 100, true, Math.min(5, 3 + (i % 3))),
    ),
    // Yuni Rahayu: minggu pertama
    sesi(id(5), 2, "06:02", "standar", 88, true, 4),
    sesi(id(5), 0, "06:02", "standar", 100, true, 4),
  ];
  // Responden lain: pola acak tetap
  for (let i = 6; i < profilList.length; i++) {
    const lalu = ORANG[i]![2];
    for (let d = lalu - 1; d >= 0; d -= 2 + (i % 2)) {
      s.push(sesi(id(i), d, "06:30", d < lalu - 7 ? "standar" : "progresif", 80 + ((d * i) % 21), true, 2 + ((d + i) % 4)));
    }
  }
  cache = { profil: profilList, sesi: s };
  return cache;
}

export function demoAdmin(): Profil {
  return {
    id: "00000000-0000-0000-0000-00000000a000",
    nama: "Peneliti",
    kode_responden: null,
    whatsapp: null,
    tanggal_lahir: null,
    role: "admin",
    kelompok: "intervensi",
    mulai_program: hariIni(),
    pss_pre: null,
    pss_post: null,
    cope_pre: null,
    cope_post: null,
  };
}
