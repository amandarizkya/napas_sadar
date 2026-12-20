import "server-only";
import { createHmac, randomInt } from "node:crypto";

/*
 * Desain Figma meminta responden masuk dengan "Nama + Kode Responden", tanpa email/kata sandi.
 * Supabase Auth tetap butuh email + kata sandi, jadi keduanya diturunkan di server:
 *   email      = <kode>@<PATIENT_EMAIL_DOMAIN>   (tidak pernah dikirimi email)
 *   kata sandi = HMAC(PATIENT_AUTH_SECRET, kode + nama)
 * Rahasia hanya ada di server, jadi kata sandi tidak bisa ditebak tanpa nama DAN kode yang cocok.
 */

export function normalizeKode(kode: string) {
  return kode.trim().toUpperCase().replace(/\s+/g, "");
}

export function normalizeNama(nama: string) {
  return nama.trim().replace(/\s+/g, " ").toLowerCase();
}

/** Kode responden baru, format MBE-12345 (sesuai contoh "ABC-12345" di desain). */
export function buatKodeResponden() {
  return `MBE-${randomInt(10000, 100000)}`;
}

export function patientEmail(kode: string) {
  const domain = process.env.PATIENT_EMAIL_DOMAIN || "responden.napas-sadar.app";
  const local = normalizeKode(kode).toLowerCase().replace(/[^a-z0-9]/g, "-");
  return `${local}@${domain}`;
}

export function patientPassword(kode: string, nama: string) {
  const secret = process.env.PATIENT_AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("PATIENT_AUTH_SECRET belum diisi (minimal 32 karakter).");
  }
  return createHmac("sha256", secret)
    .update(`${normalizeKode(kode)}:${normalizeNama(nama)}`)
    .digest("base64url");
}
