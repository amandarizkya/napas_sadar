"use server";

import { redirect } from "next/navigation";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { buatKodeResponden, normalizeKode, patientEmail, patientPassword } from "@/lib/patient-auth";
import { demoAktif } from "@/lib/demo";
import { supabaseSiap } from "@/lib/data";

export type FormState = {
  error?: string;
  fields?: Record<string, string>;
};

function read(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

const BELUM_SIAP =
  "Website belum tersambung ke database. Hubungi peneliti, atau jalankan dengan MBE_DEMO=1 untuk melihat contoh.";

export async function masuk(_prev: FormState, formData: FormData): Promise<FormState> {
  const nama = read(formData, "nama");
  const kode = normalizeKode(read(formData, "kode"));
  const fields = { nama, kode };

  if (!nama || !kode) return { error: "Isi nama dan kode responden Anda.", fields };
  if (demoAktif()) redirect("/latihan");
  if (!supabaseSiap()) return { error: BELUM_SIAP, fields };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: patientEmail(kode),
    password: patientPassword(kode, nama),
  });

  if (error || !data.user) {
    return {
      error: "Nama atau kode responden tidak cocok. Periksa kembali, atau hubungi peneliti lewat WhatsApp.",
      fields,
    };
  }
  redirect("/latihan");
}

export async function daftar(_prev: FormState, formData: FormData): Promise<FormState> {
  const nama = read(formData, "nama").replace(/\s+/g, " ");
  const whatsapp = read(formData, "whatsapp").replace(/[^\d+]/g, "");
  const tanggalLahir = read(formData, "tanggal_lahir");
  const fields = { nama, whatsapp: read(formData, "whatsapp"), tanggal_lahir: tanggalLahir };

  if (nama.length < 3) return { error: "Tulis nama lengkap Anda sesuai KTP.", fields };
  if (!/^(\+62|62|0)8\d{7,12}$/.test(whatsapp))
    return { error: "Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.", fields };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggalLahir) || tanggalLahir > new Date().toISOString().slice(0, 10))
    return { error: "Isi tanggal lahir Anda.", fields };
  if (demoAktif()) redirect("/daftar/berhasil");
  if (!supabaseSiap()) return { error: BELUM_SIAP, fields };

  const admin = createAdminClient();
  const waNormal = whatsapp.replace(/^\+?62/, "0");

  // Satu nomor WhatsApp hanya untuk satu responden.
  const { data: ada } = await admin.from("profiles").select("id").eq("whatsapp", waNormal).maybeSingle();
  if (ada) {
    return {
      error: "Nomor ini sudah terdaftar. Silakan masuk, atau hubungi peneliti bila lupa kode responden.",
      fields,
    };
  }

  // Buat akun dengan kode responden acak; ulangi bila kebetulan sudah dipakai.
  for (let percobaan = 0; percobaan < 5; percobaan++) {
    const kode = buatKodeResponden();
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: patientEmail(kode),
      password: patientPassword(kode, nama),
      email_confirm: true,
      user_metadata: { nama },
    });
    if (createError?.code === "email_exists") continue;
    if (createError || !created.user) break;

    const { error: profileError } = await admin.from("profiles").insert({
      id: created.user.id,
      nama,
      kode_responden: kode,
      whatsapp: waNormal,
      tanggal_lahir: tanggalLahir,
    });
    if (profileError) {
      await admin.auth.admin.deleteUser(created.user.id);
      if (profileError.code === "23505") continue; // kode bentrok
      break;
    }

    const supabase = await createClient();
    await supabase.auth.signInWithPassword({
      email: patientEmail(kode),
      password: patientPassword(kode, nama),
    });
    redirect("/daftar/berhasil");
  }

  return { error: "Pendaftaran gagal. Coba lagi beberapa saat lagi.", fields };
}

export async function masukAdmin(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = read(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const fields = { email };

  if (!email || !password) return { error: "Isi email dan kata sandi.", fields };
  if (demoAktif()) redirect("/admin");
  if (!supabaseSiap()) return { error: BELUM_SIAP, fields };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "Email atau kata sandi salah.", fields };

  const { data: profil } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle<{ role: string }>();
  if (profil?.role !== "admin") {
    await supabase.auth.signOut();
    return { error: "Akun ini bukan akun peneliti.", fields };
  }
  redirect("/admin");
}

export async function keluar() {
  if (supabaseSiap() && !demoAktif()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/masuk");
}

export async function keluarAdmin() {
  if (supabaseSiap() && !demoAktif()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/masuk");
}
