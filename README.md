# Mindful Breathing Exercise (napas_sadar)

Website latihan napas sadar untuk pasien kanker payudara (penelitian skripsi Jurusan Keperawatan,
Poltekkes Kemenkes Yogyakarta). Dibangun dari desain Figma "Mindful Breathing Exercise".

- **Pasien**: daftar (nama, WhatsApp, tanggal lahir) → mendapat **Kode Responden** (mis. `MBE-12345`) → masuk
  dengan nama + kode. Menu: Ruang Latihan (video panduan 5 menit, 4 tahap), Mini-practice, e-Diary,
  Riwayat & Bantuan.
- **Peneliti (admin)**: `/admin/masuk` dengan email + kata sandi. Dashboard pemantauan, data responden,
  detail per responden, isi skor PSS-10 / Brief COPE, unduh data Excel.

Teknologi: Next.js 16 (App Router), Tailwind CSS 4, Supabase (Auth + Postgres + RLS), di-deploy ke Vercel.

## Menjalankan di komputer

```powershell
npm install
copy .env.example .env.local
npm run dev
```

Untuk melihat tampilan dengan data contoh **tanpa Supabase**, isi `.env.local` dengan `MBE_DEMO=1`
(hanya berlaku di `npm run dev`). Lalu buka http://localhost:3000/latihan atau http://localhost:3000/admin.

## Menyiapkan Supabase

1. Buat project di https://supabase.com (region Singapore disarankan).
2. **SQL Editor** → jalankan isi `supabase/migrations/0001_skema.sql`.
3. **Authentication → Sign In / Providers → Email**: matikan *Confirm email* (akun pasien memakai email internal).
4. **Project Settings → API Keys**: salin Project URL, *publishable key*, dan *secret key* ke `.env.local`.
5. Isi `PATIENT_AUTH_SECRET` dengan string acak ≥ 32 karakter (lihat `.env.example`). Jangan diganti setelah ada
   pasien terdaftar.
6. Buat akun peneliti: **Authentication → Users → Add user** (email + kata sandi, centang *Auto Confirm*), lalu di
   SQL Editor:

   ```sql
   insert into public.profiles (id, nama, role)
   select id, 'Peneliti', 'admin' from auth.users where email = 'email-peneliti@contoh.com';
   ```

## Deploy ke Vercel

1. Unggah folder ini ke GitHub (berkas `.env.local` tidak ikut karena ada di `.gitignore`).
2. Di Vercel: **Add New → Project** → pilih repositori → framework Next.js terdeteksi otomatis.
3. Tambahkan *Environment Variables* sesuai `.env.example` (kecuali `MBE_DEMO`).
4. Deploy. Region fungsi diatur ke Singapura (`sin1`) lewat `vercel.json`.

## Catatan

- Video panduan: `public/video/latihan.mp4` (5 menit, 720p 30fps, ±11 MB; dikompres dari file asli 68 MB dengan
  `ffmpeg -i video_final.mp4 -c:v libx264 -preset slow -crf 24 -tune animation -r 30 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart latihan.mp4`).
  Untuk mengganti video, timpa file tersebut (durasi tetap 5 menit).
- Suara Mini-practice: `public/audio/mini/{tarik,embus,selesai}.mp3`, dibuat dengan ElevenLabs suara "Selva"
  (model eleven_multilingual_v2), sama dengan narasi video.
- Sesi dihitung **tuntas** bila video ditonton ≥ 80% dan e-Diary dikonfirmasi "Selesai Latihan". Melompati bagian
  video tidak menambah ketuntasan.
- Status responden di dashboard: *Perlu perhatian* (memilih "Masih tegang" 2 sesi terakhir), *Perlu pengingat*
  (5 hari tidak latihan, berhenti di bawah 50% dua kali, atau kurang dari 2 sesi tuntas menjelang akhir minggu).
