"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getAdmin } from "@/lib/data";
import { demoAktif } from "@/lib/demo";

export type SkorState = { error?: string; ok?: boolean };

function skor(formData: FormData, key: string, min: number, max: number) {
  const raw = String(formData.get(key) ?? "").trim().replace(",", ".");
  if (!raw) return { nilai: null as number | null };
  const n = Number(raw);
  if (!Number.isInteger(n) || n < min || n > max) return { error: true, nilai: null };
  return { nilai: n };
}

/** Admin mengisi skor PSS-10 dan Brief COPE (pre/post) seorang responden. */
export async function simpanSkor(_prev: SkorState, formData: FormData): Promise<SkorState> {
  await getAdmin();
  const id = String(formData.get("id") ?? "");
  const pssPre = skor(formData, "pss_pre", 0, 40);
  const pssPost = skor(formData, "pss_post", 0, 40);
  const copePre = skor(formData, "cope_pre", 21, 84);
  const copePost = skor(formData, "cope_post", 21, 84);
  if (pssPre.error || pssPost.error) return { error: "Skor PSS-10 harus bilangan bulat 0–40." };
  if (copePre.error || copePost.error) return { error: "Skor Brief COPE harus bilangan bulat 21–84." };
  if (demoAktif()) return { error: "Mode contoh: skor tidak disimpan." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      pss_pre: pssPre.nilai,
      pss_post: pssPost.nilai,
      cope_pre: copePre.nilai,
      cope_post: copePost.nilai,
    })
    .eq("id", id)
    .eq("role", "pasien");
  if (error) return { error: "Gagal menyimpan skor." };
  revalidatePath(`/admin/responden/${id}`);
  return { ok: true };
}
