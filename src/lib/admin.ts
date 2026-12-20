import "server-only";
import { getSemuaResponden } from "@/lib/data";
import { MINGGU_PROGRAM, mingguKe, tanggalWIB } from "@/lib/program";
import { ringkas, tuntas } from "@/lib/rekap";
import type { Baris } from "@/components/tabel-responden";

export async function dataPanel() {
  const { profil, sesi } = await getSemuaResponden();
  const now = new Date();
  const perOrang = new Map<string, typeof sesi>();
  for (const s of sesi) perOrang.set(s.user_id, [...(perOrang.get(s.user_id) ?? []), s]);
  const baris: Baris[] = profil.map((p) => ({ profil: p, r: ringkas(p, perOrang.get(p.id) ?? [], now) }));

  // Sesi tuntas per minggu program (minggu dihitung dari tanggal mulai tiap responden)
  const perMinggu = Array.from({ length: MINGGU_PROGRAM }, () => 0);
  const mulai = new Map(profil.map((p) => [p.id, p.mulai_program]));
  for (const s of sesi) {
    const m = mulai.get(s.user_id);
    if (!m || !tuntas(s)) continue;
    const w = mingguKe(m, tanggalWIB(s.mulai));
    if (w >= 1 && w <= MINGGU_PROGRAM) perMinggu[w - 1]!++;
  }
  const mingguBerjalan = Math.min(
    MINGGU_PROGRAM + 1,
    Math.max(0, ...baris.filter((b) => b.r.status !== "selesai").map((b) => b.r.minggu)),
  );
  return { baris, sesi, perMinggu, mingguBerjalan };
}
