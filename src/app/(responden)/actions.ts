"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { demoAktif } from "@/lib/demo";
import { DURASI_MINI, DURASI_VIDEO, type Jenis } from "@/lib/program";

async function uid() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) redirect("/masuk");
  return { supabase, id };
}

/** Membuat baris sesi saat responden pertama kali menekan putar. */
export async function mulaiSesi(jenis: Jenis): Promise<number | null> {
  if (demoAktif()) return -1;
  const { supabase, id } = await uid();
  const { data, error } = await supabase
    .from("sesi_latihan")
    .insert({ user_id: id, jenis })
    .select("id")
    .single<{ id: number }>();
  if (error) return null;
  return data.id;
}

/** Menyimpan progres menonton (dipanggil tiap 15 detik, saat jeda, berhenti, dan selesai). */
export async function simpanProgres(
  sesiId: number,
  data: { posisi: number; ditonton: number; jenis: Jenis },
) {
  if (demoAktif() || sesiId < 0) return;
  const durasi = data.jenis === "mini" ? DURASI_MINI : DURASI_VIDEO;
  const ditonton = Math.max(0, Math.min(durasi, Math.round(data.ditonton)));
  const { supabase, id } = await uid();
  await supabase
    .from("sesi_latihan")
    .update({
      jenis: data.jenis,
      posisi_detik: Math.max(0, Math.round(data.posisi)),
      ditonton_detik: ditonton,
      ketuntasan: Math.min(100, Math.round((ditonton / durasi) * 100)),
      akses_terakhir: new Date().toISOString(),
    })
    .eq("id", sesiId)
    .eq("user_id", id);
}

export type DiaryState = { error?: string; ok?: boolean };

/** e-Diary: konfirmasi "Selesai Latihan", emotikon ketenangan, catatan singkat. */
export async function simpanDiary(_prev: DiaryState, formData: FormData): Promise<DiaryState> {
  const sesiId = Number(formData.get("sesi_id"));
  const konfirmasi = formData.get("selesai") === "1";
  const ketenangan = Number(formData.get("ketenangan"));
  const catatan = String(formData.get("catatan") ?? "").trim().slice(0, 1000) || null;

  if (!konfirmasi) return { error: 'Tekan "Selesai Latihan" terlebih dahulu.' };
  if (!(ketenangan >= 1 && ketenangan <= 5)) return { error: "Pilih emotikon yang paling sesuai." };
  if (demoAktif()) return { ok: true };
  if (!Number.isInteger(sesiId) || sesiId <= 0) return { error: "Sesi tidak ditemukan." };

  const { supabase, id } = await uid();
  const { error } = await supabase
    .from("sesi_latihan")
    .update({
      selesai_latihan: true,
      ketenangan,
      catatan,
      diary_pada: new Date().toISOString(),
    })
    .eq("id", sesiId)
    .eq("user_id", id);
  if (error) return { error: "Gagal menyimpan. Periksa koneksi internet lalu coba lagi." };
  revalidatePath("/e-diary");
  revalidatePath("/riwayat");
  return { ok: true };
}
