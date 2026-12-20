import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { DEMO_ID, demoAdmin, demoAktif, demoData } from "@/lib/demo";
import type { Profil, Sesi } from "@/lib/rekap";

const KOLOM_PROFIL =
  "id, nama, kode_responden, whatsapp, tanggal_lahir, role, kelompok, mulai_program, pss_pre, pss_post, cope_pre, cope_post";

const terbaru = (a: Sesi, b: Sesi) => b.mulai.localeCompare(a.mulai);

export function supabaseSiap() {
  return !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
}

async function profilSaatIni() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims?.sub;
  if (!uid) return { supabase, profil: null };
  const { data } = await supabase.from("profiles").select(KOLOM_PROFIL).eq("id", uid).single<Profil>();
  return { supabase, profil: data };
}

/** Responden yang sedang masuk beserta semua sesinya. Admin dialihkan ke /admin. */
export async function getResponden(): Promise<{ profil: Profil; sesi: Sesi[] }> {
  await connection(); // selalu dirender per permintaan (data pribadi)
  if (demoAktif()) {
    const d = demoData();
    return { profil: d.profil.find((p) => p.id === DEMO_ID)!, sesi: d.sesi.filter((s) => s.user_id === DEMO_ID).sort(terbaru) };
  }
  if (!supabaseSiap()) redirect("/masuk");
  const { supabase, profil } = await profilSaatIni();
  if (!profil) redirect("/masuk");
  if (profil.role === "admin") redirect("/admin");
  const { data } = await supabase
    .from("sesi_latihan")
    .select("*")
    .eq("user_id", profil.id)
    .order("mulai", { ascending: false });
  return { profil, sesi: (data ?? []) as Sesi[] };
}

/** Admin yang sedang masuk. Bukan admin → halaman masuk admin. */
export async function getAdmin(): Promise<Profil> {
  await connection();
  if (demoAktif()) return demoAdmin();
  if (!supabaseSiap()) redirect("/admin/masuk");
  const { profil } = await profilSaatIni();
  if (!profil) redirect("/admin/masuk");
  if (profil.role !== "admin") redirect("/latihan");
  return profil;
}

/** Semua responden dan sesinya (hanya admin; dibatasi juga oleh RLS). */
export async function getSemuaResponden(): Promise<{ profil: Profil[]; sesi: Sesi[] }> {
  await getAdmin();
  if (demoAktif()) return demoData();
  const supabase = await createClient();
  const [{ data: profil }, { data: sesi }] = await Promise.all([
    supabase.from("profiles").select(KOLOM_PROFIL).eq("role", "pasien").order("nama"),
    supabase.from("sesi_latihan").select("*").order("mulai", { ascending: false }).limit(10000),
  ]);
  return { profil: (profil ?? []) as Profil[], sesi: (sesi ?? []) as Sesi[] };
}

export async function getDetailResponden(id: string): Promise<{ profil: Profil; sesi: Sesi[] } | null> {
  await getAdmin();
  if (demoAktif()) {
    const d = demoData();
    const p = d.profil.find((x) => x.id === id);
    return p ? { profil: p, sesi: d.sesi.filter((s) => s.user_id === id).sort(terbaru) } : null;
  }
  const supabase = await createClient();
  const { data: profil } = await supabase
    .from("profiles")
    .select(KOLOM_PROFIL)
    .eq("id", id)
    .eq("role", "pasien")
    .maybeSingle<Profil>();
  if (!profil) return null;
  const { data: sesi } = await supabase
    .from("sesi_latihan")
    .select("*")
    .eq("user_id", id)
    .order("mulai", { ascending: false });
  return { profil, sesi: (sesi ?? []) as Sesi[] };
}
