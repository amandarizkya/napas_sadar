"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { BadgeTahap, Button, ButtonLink, Gambar, Pill, Poin } from "@/components/ui";
import { DURASI_VIDEO, formatDurasi, type Jenis } from "@/lib/program";
import { SEGMEN, napasPada, segmenPada, skalaNapas, type KeadaanNapas } from "@/lib/timeline";
import { mulaiSesi, simpanProgres } from "../actions";

/*
 * Ruang Latihan (Figma 02, 05–08). Satu halaman; isi kolom kanan dan penanda step berganti
 * mengikuti posisi video (Step 1–4).
 * Video panduan: public/video/latihan.mp4. Kosongkan VIDEO_URL untuk kembali ke pemutar
 * animasi + narasi suara browser.
 */

const VIDEO_URL: string = "/video/latihan.mp4";
const ANGKA = ["satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan"];
const SIMPAN_TIAP = 15; // detik

const STEP = [
  { judul: "Posisi & kesadaran tubuh" },
  { judul: "Latihan inti" },
  { judul: "Sikap mindful" },
  { judul: "Pendinginan & e-Diary" },
] as const;

const SUB_JUDUL: Record<number, string> = {
  1: "Step 1 dari 4 · Menyiapkan tubuh sebelum latihan inti.",
  2: "Step 2 dari 4 · Ikuti penanda tempo visual, narasi, dan musik 60 BPM.",
  3: "Step 3 dari 4 · Sikap mindful menyertai seluruh latihan inti.",
  4: "Step 4 dari 4 · Menutup sesi dengan tenang, lalu mencatat di e-Diary.",
};

function hitungan(sampai: number) {
  return ANGKA.slice(0, Math.max(1, Math.min(8, sampai))).join("… ") + "…";
}

function abaAba(k: KeadaanNapas): string | null {
  if (!k.pola || k.fase === "istirahat") return null;
  if (k.fase === "tarik") return `Tarik napas perlahan lewat hidung… ${hitungan(k.pola.tarik - k.sisa + 1)}`;
  if (k.fase === "tahan") return `Tahan dengan rileks… ${hitungan(k.pola.tahan - k.sisa + 1)}`;
  return `Embuskan perlahan lewat mulut… ${hitungan(k.pola.embus - k.sisa + 1)}`;
}

export function RuangLatihan({ diaryTertunda }: { diaryTertunda: number | null }) {
  const router = useRouter();
  const [t, setT] = useState(0);
  const [main, setMain] = useState(false);
  const [mulai, setMulai] = useState(false);
  const [lembut, setLembut] = useState(false);
  const [subtitle, setSubtitle] = useState(true);
  const [suara, setSuara] = useState(true);
  const [ditonton, setDitonton] = useState(0);

  const sesiId = useRef<number | null>(null);
  const sesiDibuat = useRef<Promise<number | null> | null>(null);
  const terakhirSimpan = useRef(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const layarRef = useRef<HTMLDivElement>(null);
  const keadaan = useRef({ t: 0, ditonton: 0, lembut: false, progresif: false });

  const seg = segmenPada(t);
  const step = mulai ? seg.step : 0;
  const napas = napasPada(t, lembut);
  const ketuntasan = Math.min(100, Math.round((ditonton / DURASI_VIDEO) * 100));
  const selesai = t >= DURASI_VIDEO;
  const berjalan = main && !selesai;

  useEffect(() => {
    const k = keadaan.current;
    k.t = t;
    k.ditonton = ditonton;
    k.lembut = lembut;
    if (t >= 159 && !lembut) k.progresif = true;
  });

  const jenisSaatIni = useCallback((): Jenis => {
    const k = keadaan.current;
    return k.lembut ? "lembut" : k.progresif ? "progresif" : "standar";
  }, []);

  const simpan = useCallback(async () => {
    const id = sesiId.current ?? (await sesiDibuat.current);
    if (id == null) return;
    terakhirSimpan.current = keadaan.current.ditonton;
    await simpanProgres(id, {
      posisi: keadaan.current.t,
      ditonton: keadaan.current.ditonton,
      jenis: jenisSaatIni(),
    });
  }, [jenisSaatIni]);

  /* ---------- Jam pemutar (mode animasi) ---------- */
  useEffect(() => {
    if (!berjalan || VIDEO_URL) return;
    let sebelum = performance.now();
    const id = window.setInterval(() => {
      const kini = performance.now();
      const dt = Math.min(1, (kini - sebelum) / 1000);
      sebelum = kini;
      setT((x) => Math.min(DURASI_VIDEO, x + dt));
      setDitonton((x) => Math.min(DURASI_VIDEO, x + dt));
    }, 200);
    return () => window.clearInterval(id);
  }, [berjalan]);

  /* Selesai di akhir video: simpan progres terakhir */
  useEffect(() => {
    if (selesai && main) void simpan();
  }, [selesai, main, simpan]);

  /* Simpan progres berkala */
  useEffect(() => {
    if (ditonton - terakhirSimpan.current >= SIMPAN_TIAP) void simpan();
  }, [ditonton, simpan]);

  /* Simpan saat tab ditutup/disembunyikan */
  useEffect(() => {
    const h = () => {
      if (document.visibilityState === "hidden" && sesiId.current != null) void simpan();
    };
    document.addEventListener("visibilitychange", h);
    return () => document.removeEventListener("visibilitychange", h);
  }, [simpan]);

  /* ---------- Narasi suara (Web Speech, Bahasa Indonesia) ---------- */
  const terakhirUcap = useRef("");
  const teksNarasi = (() => {
    if (VIDEO_URL) return null;
    const aba = abaAba(napas);
    if (aba) return aba;
    let isi = "";
    for (const b of seg.teks) if (t >= b.pada) isi = b.isi;
    return isi;
  })();
  const ucapan = (() => {
    if (!napas.pola || napas.fase === "istirahat") return teksNarasi;
    return napas.fase === "tarik" ? "Tarik napas" : napas.fase === "tahan" ? "Tahan" : "Embuskan";
  })();

  useEffect(() => {
    if (!berjalan || !suara || VIDEO_URL || !ucapan || typeof speechSynthesis === "undefined") return;
    if (ucapan === terakhirUcap.current) return;
    terakhirUcap.current = ucapan;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(ucapan);
    u.lang = "id-ID";
    u.rate = 0.85;
    u.pitch = 0.95;
    const suaraId = speechSynthesis.getVoices().find((v) => v.lang.startsWith("id"));
    if (suaraId) u.voice = suaraId;
    speechSynthesis.speak(u);
  }, [ucapan, berjalan, suara]);

  useEffect(() => {
    if ((!berjalan || !suara) && typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  }, [berjalan, suara]);

  /* ---------- Aksi ---------- */
  function putar() {
    if (selesai) {
      setT(0);
    }
    if (!mulai) {
      setMulai(true);
      sesiDibuat.current = mulaiSesi(lembut ? "lembut" : "standar").then((id) => {
        sesiId.current = id;
        return id;
      });
    }
    setMain(true);
    void videoRef.current?.play();
  }

  function jeda() {
    setMain(false);
    videoRef.current?.pause();
    void simpan();
  }

  function lompatKe(detik: number) {
    const tujuan = Math.max(0, Math.min(DURASI_VIDEO, detik));
    setT(tujuan);
    if (videoRef.current) videoRef.current.currentTime = tujuan;
  }

  function lewatiTahap() {
    const i = SEGMEN.indexOf(seg);
    lompatKe(SEGMEN[i + 1]?.mulai ?? DURASI_VIDEO);
  }

  async function hentikan() {
    setMain(false);
    videoRef.current?.pause();
    await simpan();
    router.push("/e-diary");
  }

  async function keDiary() {
    await simpan();
    router.push("/e-diary");
  }

  function layarPenuh() {
    const el = layarRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  }

  /* ---------- Tampilan ---------- */
  const labelBab = (() => {
    let bab = seg.bab;
    if (lembut && seg.siklus) bab = bab.replace(/Pola (standar|progresif) [\d :]+/, "Pola lembut 4 : 6");
    if (napas.siklus && seg.siklus)
      bab += ` · siklus ${napas.siklus} dari ${seg.siklus.pola === "standar" ? 4 : 8}`;
    return bab;
  })();

  return (
    <main className="flex flex-col gap-[18px] px-5 pt-8 pb-16 sm:px-16 lg:pt-11">
      <div className="flex flex-col gap-[6px]">
        <h1 className="text-[28px] leading-[1.1] font-extrabold text-plum sm:text-[32px]">Ruang Latihan</h1>
        <p className="max-w-[640px] text-[16px] leading-[1.5] text-soft">
          {step > 0
            ? SUB_JUDUL[step]
            : "Putar video panduan 5 menit dan ikuti instruksinya. Penanda tempo visual, narasi Bahasa Indonesia, dan musik instrumental 60 BPM sudah ada di dalam video."}
        </p>
      </div>

      {mulai && <PenandaStep step={step} />}

      {!mulai && diaryTertunda != null && (
        <p className="rounded-[16px] bg-blush px-4 py-3 text-[14px] leading-[1.5] text-ink">
          <b className="text-plum">Ada sesi yang belum dicatat.</b> Isi e-Diary untuk sesi sebelumnya agar terhitung
          tuntas.{" "}
          <Link href="/e-diary" className="font-bold text-berry underline">
            Isi e-Diary
          </Link>
        </p>
      )}

      <div className="flex flex-col items-start gap-[18px] lg:flex-row">
        {/* Pemutar video (Figma 43:66) */}
        <section className="flex w-full min-w-0 flex-1 flex-col gap-4 rounded-[24px] border border-line bg-card px-4 pt-4 pb-5 shadow-kartu">
          <div
            ref={layarRef}
            className="relative aspect-[660/372] w-full overflow-hidden rounded-[16px] bg-video"
          >
            {VIDEO_URL ? (
              <video
                ref={videoRef}
                src={VIDEO_URL}
                className="absolute inset-0 size-full object-cover"
                playsInline
                muted={!suara}
                onTimeUpdate={(e) => {
                  const now = e.currentTarget.currentTime;
                  setT((sebelum) => {
                    const dt = now - sebelum;
                    if (dt > 0 && dt < 1.5) setDitonton((x) => Math.min(DURASI_VIDEO, x + dt));
                    return now;
                  });
                }}
                onEnded={() => setT(DURASI_VIDEO)}
              />
            ) : (
              <Animasi t={t} step={step} napas={napas} mulai={mulai} />
            )}

            {!VIDEO_URL && (
              <span className="absolute top-[4.3%] left-[2.4%] rounded-full bg-black/45 px-[10px] py-[5px] text-[11px] leading-[1.2] font-bold text-white sm:text-[12px]">
                {mulai ? labelBab : "Pembukaan"}
              </span>
            )}

            {!berjalan && (
              <button
                type="button"
                onClick={putar}
                aria-label={selesai ? "Putar ulang" : "Putar video"}
                className="absolute inset-0 flex items-center justify-center bg-black/30"
              >
                <Gambar
                  src="/figma/tombol-putar-besar.svg"
                  size={84}
                  className="-mt-[6.5%] size-[60px] sm:size-[84px]"
                />
              </button>
            )}

            {subtitle && berjalan && teksNarasi && (
              <p className="absolute bottom-[17%] left-1/2 max-w-[92%] -translate-x-1/2 rounded-[8px] bg-black/40 px-3 py-[6px] text-center text-[13px] leading-[1.4] font-medium text-white backdrop-blur-[4px] sm:text-[16px]">
                {teksNarasi}
              </p>
            )}

            {/* Kontrol */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[70px] bg-gradient-to-b from-black/0 to-black/60" />
            <input
              type="range"
              min={0}
              max={DURASI_VIDEO}
              step={1}
              value={Math.floor(t)}
              onChange={(e) => lompatKe(Number(e.target.value))}
              aria-label="Posisi video"
              className="absolute right-4 bottom-[36px] left-4 h-4 cursor-pointer opacity-0"
            />
            <div className="pointer-events-none absolute right-4 bottom-[42px] left-4 h-1 rounded-[2px] bg-white/30">
              <div className="h-1 rounded-[2px] bg-mustard" style={{ width: `${(t / DURASI_VIDEO) * 100}%` }} />
            </div>
            <div
              className="pointer-events-none absolute bottom-[38px] size-3 -translate-x-1/2"
              style={{ left: `calc(16px + (100% - 32px) * ${t / DURASI_VIDEO})` }}
            >
              <Gambar src="/figma/penanda-posisi.svg" size={12} />
            </div>
            <div className="absolute inset-x-[14px] bottom-[12px] flex items-center gap-2">
              <button type="button" onClick={berjalan ? jeda : putar} aria-label={berjalan ? "Jeda" : "Putar"}>
                <Gambar src={berjalan ? "/figma/ikon-jeda.svg" : "/figma/ikon-putar.svg"} size={22} />
              </button>
              <span className="text-[13px] leading-[1.2] font-semibold text-white">
                {formatDurasi(t)} / {formatDurasi(DURASI_VIDEO)}
              </span>
              <span className="flex-1" />
              <button
                type="button"
                onClick={() => setSubtitle((s) => !s)}
                aria-pressed={subtitle}
                aria-label="Subtitle"
                className={subtitle ? "" : "opacity-50"}
              >
                <Gambar src="/figma/ikon-subtitle.svg" size={22} />
              </button>
              <button
                type="button"
                onClick={() => setSuara((s) => !s)}
                aria-pressed={suara}
                aria-label={suara ? "Matikan suara" : "Nyalakan suara"}
                className={`ml-3 ${suara ? "" : "opacity-50"}`}
              >
                <Gambar src="/figma/ikon-volume.svg" size={22} />
              </button>
              <button type="button" onClick={layarPenuh} aria-label="Layar penuh" className="ml-3">
                <Gambar src="/figma/ikon-layar-penuh.svg" size={22} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <h2 className="flex-1 text-[17px] leading-[1.3] font-bold text-plum">
              Video panduan Mindful Breathing Exercise
            </h2>
            <Pill>5 menit</Pill>
          </div>
          <p className="text-[14px] leading-[1.5] text-soft">Ketuntasan video {ketuntasan}%</p>

          {step === 2 && <TigaFase />}

          {!mulai ? (
            <div>
              <Button varian="mustard" onClick={putar}>
                Putar video
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-[10px]">
              <Button varian="mustard" onClick={berjalan ? jeda : putar}>
                {berjalan ? "Jeda" : selesai ? "Putar ulang" : "Lanjutkan"}
              </Button>
              <Button varian="outline" onClick={lewatiTahap} disabled={selesai}>
                Lewati tahap
              </Button>
              <Button
                varian="outline"
                onClick={() => setLembut((x) => !x)}
                aria-pressed={lembut}
                className={lembut ? "bg-blush" : ""}
              >
                {lembut ? "Pakai tahan napas" : "Tanpa tahan napas"}
              </Button>
              <Button varian="outline" onClick={hentikan}>
                Hentikan
              </Button>
            </div>
          )}
        </section>

        {/* Kolom kanan */}
        <aside className="flex w-full flex-col gap-[14px] lg:w-[440px] lg:shrink-0">
          {step === 0 && <KolomAwal t={t} onPilih={(d) => (mulai ? lompatKe(d) : undefined)} />}
          {step === 1 && <PanduanStep1 />}
          {step === 2 && <PanduanStep2 />}
          {step === 3 && <PanduanStep3 />}
          {step === 4 && <PanduanStep4 onDiary={keDiary} />}
        </aside>
      </div>
    </main>
  );
}

/* ---------- Animasi di dalam "video" (Figma 49:78, 48:78, 49:96, 49:132, 49:141) ---------- */

function Animasi({ t, step, napas, mulai }: { t: number; step: number; napas: KeadaanNapas; mulai: boolean }) {
  const skala = 0.82 + (skalaNapas(napas) - 0.72) * (0.18 / 0.28);
  const penanda =
    step === 2
      ? "/figma/penanda-tempo-aktif.svg"
      : step === 3
        ? "/figma/penanda-tempo-mindful.svg"
        : step === 4
          ? "/figma/penanda-tempo-pendinginan.svg"
          : "/figma/penanda-tempo.svg";
  return (
    <>
      <Gambar src="/figma/video-bg.svg" w={660} h={372} className="absolute inset-0 size-full" />
      <div className="absolute top-[4.3%] left-1/2 aspect-square h-[78.5%] -translate-x-1/2">
        {step === 1 ? (
          <Gambar src="/figma/ilustrasi-posisi.svg" size={292} className="size-full" />
        ) : (
          <Gambar
            src={penanda}
            size={292}
            className="napas-skala size-full"
            // Lingkaran membesar saat menarik napas dan mengecil saat mengembuskan
            style={{ transform: `scale(${mulai ? skala : 1})` }}
          />
        )}
      </div>
      {step === 3 && <PikiranLewat t={t} />}
    </>
  );
}

const PIKIRAN = [
  { teks: "jadwal kemoterapi", kiri: "2%", atas: "13%", op: 0.8 },
  { teks: "hasil kontrol", kiri: "80%", atas: "24%", op: 0.65 },
  { teks: "rasa lelah", kiri: "83%", atas: "61%", op: 0.55 },
];

function PikiranLewat({ t }: { t: number }) {
  return (
    <>
      {PIKIRAN.map((p, i) => {
        const geser = Math.sin((t + i * 7) / 6) * 6;
        return (
          <span
            key={p.teks}
            className="absolute hidden rounded-full border border-dashed border-white/35 bg-white/15 px-[14px] py-2 text-[15px] font-medium whitespace-nowrap text-white transition-transform duration-1000 sm:block"
            style={{ left: p.kiri, top: p.atas, opacity: p.op, transform: `translate(${i === 0 ? 0 : "-20%"}, ${geser}px)` }}
          >
            {p.teks}
          </span>
        );
      })}
    </>
  );
}

/* ---------- Penanda step (Figma 13:75) ---------- */

function PenandaStep({ step }: { step: number }) {
  return (
    <ol className="grid grid-cols-2 gap-[10px] lg:grid-cols-4">
      {STEP.map((s, i) => {
        const n = (i + 1) as 1 | 2 | 3 | 4;
        const aktif = n === step;
        const lewat = n < step;
        return (
          <li
            key={s.judul}
            aria-current={aktif ? "step" : undefined}
            className={`flex items-center gap-[10px] rounded-[14px] py-[10px] pr-[14px] pl-[12px] ${
              aktif ? "border-2 border-berry bg-card shadow-kartu" : lewat ? "" : "opacity-60"
            }`}
          >
            <BadgeTahap tahap={n} isi={lewat ? "✓" : n} />
            <span
              className={`text-[15px] leading-[1.3] ${
                aktif ? "font-bold text-plum" : lewat ? "font-semibold text-ink" : "font-semibold text-soft"
              }`}
            >
              {s.judul}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function TigaFase() {
  const fase = [
    { titik: "/figma/titik-inhalasi.svg", nama: "Inhalasi", ket: "4 detik · hidung" },
    { titik: "/figma/titik-retensi.svg", nama: "Retensi", ket: "2 / 7 detik · rileks" },
    { titik: "/figma/titik-ekshalasi.svg", nama: "Ekshalasi", ket: "6 / 8 detik · mulut" },
  ];
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {fase.map((f) => (
        <div key={f.nama} className="flex items-center gap-[10px] rounded-[14px] border border-line bg-bg px-3 py-[10px]">
          <Gambar src={f.titik} size={14} />
          <div className="flex flex-col leading-[1.3]">
            <span className="text-[14px] font-bold text-ink">{f.nama}</span>
            <span className="text-[12px] text-soft">{f.ket}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Kolom kanan ---------- */

function KartuPanduan({ children }: { children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-[20px] border border-line bg-card p-5 shadow-kartu">{children}</section>
  );
}

function JudulPanduan({ children }: { children: ReactNode }) {
  return <h2 className="text-[22px] leading-[1.15] font-extrabold text-plum">{children}</h2>;
}

function KolomAwal({ t, onPilih }: { t: number; onPilih: (detik: number) => void }) {
  return (
    <>
      <section className="flex flex-col rounded-[20px] border border-line bg-card p-5 shadow-kartu">
        <h2 className="pb-2 text-[18px] leading-[1.2] font-bold text-plum">Isi video · 5 menit</h2>
        <ol>
          {SEGMEN.map((s, i) => (
            <li key={s.mulai} className={i ? "border-t border-line" : ""}>
              <button
                type="button"
                onClick={() => onPilih(s.mulai)}
                className={`flex w-full items-start gap-3 py-[9px] text-left text-[14px] leading-[1.4] ${
                  t >= s.mulai && t < s.selesai && t > 0 ? "font-semibold" : ""
                }`}
              >
                <span className="w-12 shrink-0 font-bold text-berry">{formatDurasi(s.mulai)}</span>
                <span className="flex-1 text-ink">{s.judulIsi}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="pt-2 text-[13px] leading-[1.5] text-soft">
          Belum kuat menahan napas 7 detik? Tetap di pola standar, atau tekan &quot;Tanpa tahan napas&quot; untuk
          pola lembut 4 : 6.
        </p>
      </section>
      <KartuMini />
      <p className="rounded-[16px] bg-blush px-4 py-[14px] text-[15px] leading-[1.5] text-ink">
        <b className="text-plum">Hentikan latihan bila:</b> pusing atau kesemutan (bernapas biasa sambil tetap
        duduk, sesi berikutnya pakai pola lembut 4:6), sesak atau sangat lelah (istirahat posisi semi-Fowler), atau
        panik dan menangis lama (buka mata, minum air hangat).{" "}
        <Link href="/riwayat#bantuan" className="font-bold text-berry underline">
          Panduan keamanan lengkap
        </Link>
      </p>
    </>
  );
}

function KartuMini() {
  return (
    <section className="flex flex-col gap-[10px] rounded-[20px] bg-band px-5 py-[18px]">
      <h2 className="text-[18px] leading-[1.2] font-bold text-white">Cemas mendadak?</h2>
      <p className="text-[14px] leading-[1.5] text-white">
        Latihan singkat 3–5 siklus napas (30–60 detik) dengan panduan suara, misalnya menjelang kemoterapi atau
        kontrol.
      </p>
      <ButtonLink href="/latihan/mini" varian="mustard" className="w-full">
        Mulai mini-practice
      </ButtonLink>
    </section>
  );
}

function PanduanStep1() {
  return (
    <>
      <KartuPanduan>
        <div className="flex items-center gap-[10px]">
          <BadgeTahap tahap={1} />
          <Pill>00:35 – 01:15</Pill>
        </div>
        <JudulPanduan>Pengaturan posisi & pemusatan kesadaran tubuh</JudulPanduan>
        <ol>
          <Poin nomor={1} pertama>
            Duduk tegak santai di kursi bersandaran dengan telapak kaki menapak lantai, atau berbaring setengah duduk
            (semi-Fowler) yang nyaman.
          </Poin>
          <Poin nomor={2}>Pilih ruangan tenang dan aktifkan mode senyap ponsel.</Poin>
          <Poin nomor={3}>Pejamkan mata perlahan, atau tatap lembut layar penanda napas.</Poin>
          <Poin nomor={4}>Lemaskan otot wajah, bahu, dan leher.</Poin>
          <Poin nomor={5}>Letakkan satu telapak tangan di dada dan satu telapak tangan di perut.</Poin>
          <Poin nomor={6}>Tarik 2–3 napas alami untuk merasakan gerak diafragma.</Poin>
        </ol>
      </KartuPanduan>
      <p className="rounded-[16px] bg-blush px-4 py-[14px] text-[14px] leading-[1.5] text-ink">
        Gunakan bantal penyangga bila perlu. Pastikan pakaian longgar dan tidak menekan dada, luka operasi, atau
        lengan limfedema.
      </p>
    </>
  );
}

function PanduanStep2() {
  return (
    <>
      <KartuPanduan>
        <div className="flex items-center gap-[10px]">
          <BadgeTahap tahap={2} />
          <Pill>01:15 – 03:55</Pill>
        </div>
        <JudulPanduan>Latihan inti mindful breathing (pernapasan diafragma)</JudulPanduan>
        <p className="text-[15px] leading-[1.5] text-soft">
          Penanda tempo visual, narasi berbahasa Indonesia, dan musik instrumental 60 BPM memandu setiap siklus.
        </p>
        <ol>
          <Poin nomor={1} pertama>
            <b>Inhalasi:</b> tarik napas perlahan dan dalam lewat hidung selama 4 detik hingga perut mengembang
            lembut.
          </Poin>
          <Poin nomor={2}>
            <b>Retensi:</b> tahan napas secara rileks 2 detik (pola standar/pemula) atau 7 detik (pola progresif).
            Lewati bila terasa sesak atau tidak nyaman.
          </Poin>
          <Poin nomor={3}>
            <b>Ekshalasi:</b> embuskan perlahan dan tuntas lewat mulut sedikit mengerucut selama 6 detik (standar)
            atau 8 detik (progresif) hingga perut mengempis.
          </Poin>
          <Poin nomor={4}>
            Video memandu 4 siklus pola standar (48 detik), lalu 4 siklus pola progresif (76 detik).
          </Poin>
        </ol>
      </KartuPanduan>
      <section className="flex flex-col gap-2 rounded-[20px] border border-line bg-card p-5 leading-[1.5] shadow-kartu">
        <p className="text-[14px] text-soft">Urutan latihan inti</p>
        <p className="text-[16px] font-bold text-plum">4 siklus pola standar → 4 siklus pola progresif</p>
        <p className="text-[14px] text-soft">
          Bila belum kuat atau terasa pusing, tetap di pola standar, atau tekan &quot;Tanpa tahan napas&quot; untuk
          pola lembut 4 : 6.
        </p>
      </section>
    </>
  );
}

function PanduanStep3() {
  return (
    <>
      <KartuPanduan>
        <div className="flex items-center gap-[10px]">
          <BadgeTahap tahap={3} />
          <Pill>siklus 3–8</Pill>
        </div>
        <JudulPanduan>Sikap berkesadaran penuh (mindful)</JudulPanduan>
        <p className="text-[15px] leading-[1.5] text-soft">
          Dilatih bersamaan dengan pola progresif. Narasi mengajak pasien kembali ke napas setiap kali perhatian
          teralihkan.
        </p>
        <ol>
          <Poin nomor={1} pertama>
            Pusatkan perhatian penuh pada sensasi udara yang masuk dan keluar.
          </Poin>
          <Poin nomor={2}>Bila muncul pikiran cemas tentang penyakit atau aktivitas lain, sadari pikiran itu.</Poin>
          <Poin nomor={3}>Jangan melawan pikiran tersebut, dan jangan menghakimi diri sendiri.</Poin>
          <Poin nomor={4}>Kembalikan fokus secara lembut pada napas saat ini.</Poin>
        </ol>
      </KartuPanduan>
      <p className="rounded-[16px] bg-blush px-4 py-[14px] text-[14px] leading-[1.5] text-ink">
        <b className="text-plum">Contoh narasi:</b> &quot;Pikiran datang dan pergi seperti awan. Tidak ada yang perlu
        diperbaiki. Cukup kembali ke napas, saat ini.&quot;
      </p>
    </>
  );
}

function PanduanStep4({ onDiary }: { onDiary: () => void }) {
  return (
    <>
      <KartuPanduan>
        <div className="flex items-center gap-[10px]">
          <BadgeTahap tahap={4} />
          <Pill>03:55 – 04:35</Pill>
        </div>
        <JudulPanduan>Pendinginan, e-Diary & mini-practice</JudulPanduan>
        <ol>
          <Poin nomor={1} pertama>
            Lepaskan hitungan dan biarkan napas kembali ke irama alami selama 20–30 detik.
          </Poin>
          <Poin nomor={2}>Gerakkan perlahan jari tangan dan kaki.</Poin>
          <Poin nomor={3}>Buka mata perlahan sambil menyadari rasa tenang.</Poin>
          <Poin nomor={4}>
            Tekan konfirmasi &quot;Selesai Latihan&quot;, pilih emotikon ketenangan, dan isi catatan singkat di
            e-Diary.
          </Poin>
        </ol>
      </KartuPanduan>
      <section className="flex flex-col gap-[10px] rounded-[20px] bg-band p-5">
        <Gambar src="/figma/ikon-selesai.svg" size={44} />
        <h2 className="text-[20px] leading-[1.2] font-bold text-white">Latihan selesai</h2>
        <p className="text-[15px] leading-[1.5] text-white">
          Terima kasih sudah meluangkan waktu untuk diri sendiri. Lanjutkan ke e-Diary untuk mencatat sesi ini.
        </p>
        <Button varian="mustard" className="w-full" onClick={onDiary}>
          Isi e-Diary sekarang
        </Button>
      </section>
      <p className="rounded-[16px] bg-blush px-4 py-[14px] text-[14px] leading-[1.5] text-ink">
        <b className="text-plum">Cemas mendadak di luar jadwal latihan?</b> Lakukan mini-practice 3–5 siklus napas
        (30–60 detik), misalnya menjelang kemoterapi atau kontrol.
      </p>
    </>
  );
}
