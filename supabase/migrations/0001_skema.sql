-- Mindful Breathing Exercise · struktur database.
-- Jalankan di Supabase: SQL Editor → New query → tempel seluruh isi file ini → Run.

-- ---------------------------------------------------------------------------
-- Profil responden (pasien) dan admin (peneliti/pembimbing)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  nama            text not null,
  kode_responden  text unique,                    -- kosong untuk admin
  whatsapp        text,
  tanggal_lahir   date,
  role            text not null default 'pasien' check (role in ('pasien', 'admin')),
  kelompok        text not null default 'intervensi',
  mulai_program   date not null default (now() at time zone 'Asia/Jakarta')::date,
  -- Skor kuesioner, diisi peneliti (PSS-10: 0–40, Brief COPE: 21–84)
  pss_pre         smallint check (pss_pre between 0 and 40),
  pss_post        smallint check (pss_post between 0 and 40),
  cope_pre        smallint check (cope_pre between 21 and 84),
  cope_post       smallint check (cope_post between 21 and 84),
  created_at      timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Cek peran admin tanpa memicu RLS berulang pada tabel profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

drop policy if exists "profil: baca milik sendiri atau admin" on public.profiles;
create policy "profil: baca milik sendiri atau admin"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

-- Hanya admin yang boleh mengubah profil (mis. skor pre/post-test).
-- Pendaftaran responden ditulis oleh server dengan kunci rahasia.
drop policy if exists "profil: admin ubah" on public.profiles;
create policy "profil: admin ubah"
  on public.profiles for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;

-- ---------------------------------------------------------------------------
-- Sesi latihan: satu baris setiap kali responden memutar video panduan
-- atau mini-practice. e-Diary disimpan pada baris sesi yang sama.
-- ---------------------------------------------------------------------------
create table if not exists public.sesi_latihan (
  id               bigint generated always as identity primary key,
  user_id          uuid not null references public.profiles (id) on delete cascade,
  jenis            text not null default 'standar'
                     check (jenis in ('standar', 'progresif', 'lembut', 'mini')),
  mulai            timestamptz not null default now(),
  akses_terakhir   timestamptz not null default now(),
  posisi_detik     integer not null default 0 check (posisi_detik >= 0),
  ditonton_detik   integer not null default 0 check (ditonton_detik >= 0),
  ketuntasan       smallint not null default 0 check (ketuntasan between 0 and 100),
  -- e-Diary
  selesai_latihan  boolean not null default false,
  ketenangan       smallint check (ketenangan between 1 and 5),
  catatan          text check (char_length(catatan) <= 1000),
  diary_pada       timestamptz
);
create index if not exists sesi_latihan_user_idx on public.sesi_latihan (user_id, mulai desc);

alter table public.sesi_latihan enable row level security;

drop policy if exists "sesi: baca milik sendiri atau admin" on public.sesi_latihan;
create policy "sesi: baca milik sendiri atau admin"
  on public.sesi_latihan for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "sesi: tulis milik sendiri" on public.sesi_latihan;
create policy "sesi: tulis milik sendiri"
  on public.sesi_latihan for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "sesi: ubah milik sendiri" on public.sesi_latihan;
create policy "sesi: ubah milik sendiri"
  on public.sesi_latihan for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

grant select, insert, update on public.sesi_latihan to authenticated;
grant all on public.sesi_latihan to service_role;
