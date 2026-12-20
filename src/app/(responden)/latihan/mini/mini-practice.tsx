"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button, ButtonLink, Gambar, Pill, Poin } from "@/components/ui";
import { DURASI_MINI } from "@/lib/program";
import { mulaiSesi, simpanProgres } from "../../actions";

/* Mini-practice (Figma 09): 4 siklus pola lembut 4 : 6 dengan panduan suara. */

const TARIK = 4;
const EMBUS = 6;
const SIKLUS = DURASI_MINI / (TARIK + EMBUS); // 4

type Fase = "tarik" | "embus" | "selesai";

/** Keadaan napas pada detik t: siklus ke-, fase, hitungan (1, 2, 3, …), ukuran bola 0–1, dan posisi dalam siklus 0–1. */
function keadaan(t: number) {
  const ke = Math.min(SIKLUS - 1, Math.floor(t / (TARIK + EMBUS)));
  const dalam = t - ke * (TARIK + EMBUS);
  if (t >= DURASI_MINI) {
    return { siklus: SIKLUS, fase: "selesai" as Fase, sisa: 0, hitung: 0, ukuran: 0, posisi: 1 };
  }
  const posisi = dalam / (TARIK + EMBUS);
  if (dalam < TARIK) {
    return {
      siklus: ke + 1,
      fase: "tarik" as Fase,
      sisa: Math.ceil(TARIK - dalam),
      hitung: Math.floor(dalam) + 1,
      ukuran: ease(dalam / TARIK),
      posisi,
    };
  }
  const d = dalam - TARIK;
  return {
    siklus: ke + 1,
    fase: "embus" as Fase,
    sisa: Math.ceil(EMBUS - d),
    hitung: Math.floor(d) + 1,
    ukuran: 1 - ease(d / EMBUS),
    posisi,
  };
}

function ease(x: number) {
  return 0.5 - Math.cos(Math.PI * Math.min(1, Math.max(0, x))) / 2;
}

/* Panduan suara: rekaman ElevenLabs (suara "Selva"), sama dengan narasi video. */
const KLIP: Record<Fase, string> = {
  tarik: "/audio/mini/tarik.mp3",
  embus: "/audio/mini/embus.mp3",
  selesai: "/audio/mini/selesai.mp3",
};

/* Warna mengikuti video panduan. */
const WARNA = {
  tarik: { bola: "#d62f6a", angka: "#ffffff", label: "#f07aa0", cincin: "#d62f6a" },
  embus: { bola: "#f6e1c3", angka: "#5a1230", label: "#f6e1c3", cincin: "#f6e1c3" },
};

/** Titik pada lingkaran, 0 = atas, searah jarum jam. */
function titik(r: number, p: number) {
  const a = p * 2 * Math.PI - Math.PI / 2;
  return [200 + r * Math.cos(a), 200 + r * Math.sin(a)] as const;
}

function busur(r: number, dari: number, ke: number) {
  const [x1, y1] = titik(r, dari);
  const [x2, y2] = titik(r, ke);
  return `M ${x1} ${y1} A ${r} ${r} 0 ${ke - dari > 0.5 ? 1 : 0} 1 ${x2} ${y2}`;
}

const BAGIAN_TARIK = TARIK / (TARIK + EMBUS);
const CELAH = 0.008;
const R_CINCIN = 172;

function PenandaNapas({ k, mulai }: { k: ReturnType<typeof keadaan>; mulai: boolean }) {
  const fase = !mulai || k.fase === "selesai" ? "embus" : k.fase;
  const w = WARNA[fase];
  const ukuran = !mulai ? 0.5 : k.fase === "selesai" ? 0.35 : k.ukuran;
  const r = 62 + 58 * ukuran;
  const posisi = mulai ? k.posisi : 0;
  const [dx, dy] = titik(R_CINCIN, posisi);
  const segmen = [
    { dari: CELAH, ke: BAGIAN_TARIK - CELAH, warna: WARNA.tarik.cincin },
    { dari: BAGIAN_TARIK + CELAH, ke: 1 - CELAH, warna: WARNA.embus.cincin },
  ];
  return (
    <svg viewBox="0 0 400 400" className="size-full" aria-hidden>
      <defs>
        <radialGradient id="mini-cahaya">
          <stop offset="0%" stopColor={w.bola} stopOpacity="0.45" />
          <stop offset="100%" stopColor={w.bola} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mini-bola" cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Cincin fase: redup sebagai jalur, terang untuk bagian yang sudah dilalui */}
      {segmen.map((g) => (
        <path key={g.dari} d={busur(R_CINCIN, g.dari, g.ke)} fill="none" stroke={g.warna} strokeOpacity="0.28" strokeWidth="5" strokeLinecap="round" />
      ))}
      {segmen.map((g) =>
        posisi > g.dari ? (
          <path
            key={`p${g.dari}`}
            d={busur(R_CINCIN, g.dari, Math.min(g.ke, posisi))}
            fill="none"
            stroke={g.warna}
            strokeWidth="5"
            strokeLinecap="round"
          />
        ) : null,
      )}
      <circle cx="200" cy="200" r="156" fill="none" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1.5" />
      <circle cx="200" cy="200" r={r + 34} fill="url(#mini-cahaya)" />
      <circle cx="200" cy="200" r={r} fill={w.bola} />
      <circle cx="200" cy="200" r={r} fill="url(#mini-bola)" />
      {mulai && k.fase !== "selesai" && (
        <>
          <circle cx="200" cy="200" r="34" fill="#ffffff" fillOpacity={fase === "tarik" ? 0.12 : 0.35} />
          <text
            x="200"
            y="200"
            textAnchor="middle"
            dominantBaseline="central"
            fill={w.angka}
            fontSize="46"
            fontWeight="800"
            fontFamily="inherit"
          >
            {k.hitung}
          </text>
        </>
      )}
      <circle cx={dx} cy={dy} r="8" fill="#ffffff" />
    </svg>
  );
}

export function MiniPractice() {
  const [t, setT] = useState(0);
  const [main, setMain] = useState(false);
  const [mulai, setMulai] = useState(false);
  const sesi = useRef<Promise<number | null> | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const tRef = useRef(0);
  useEffect(() => {
    tRef.current = t;
  });
  const k = keadaan(t);
  const selesai = t >= DURASI_MINI;
  const berjalan = main && !selesai;

  const simpan = useCallback(async () => {
    const id = await sesi.current;
    if (id != null) await simpanProgres(id, { posisi: tRef.current, ditonton: tRef.current, jenis: "mini" });
  }, []);

  useEffect(() => {
    if (!berjalan) return;
    let sebelum = performance.now();
    const id = window.setInterval(() => {
      const kini = performance.now();
      const dt = Math.min(1, (kini - sebelum) / 1000);
      sebelum = kini;
      setT((x) => Math.min(DURASI_MINI, x + dt));
    }, 100);
    return () => window.clearInterval(id);
  }, [berjalan]);

  // Panduan suara di awal setiap fase
  const fasePanduan = main ? `${k.siklus}-${k.fase}` : "";
  useEffect(() => {
    if (!fasePanduan) return;
    const fase = fasePanduan.split("-")[1] as Fase;
    audio.current?.pause();
    const a = new Audio(KLIP[fase]);
    audio.current = a;
    void a.play().catch(() => {});
  }, [fasePanduan]);

  // Siapkan klip lebih awal agar tidak terlambat saat fase berganti
  useEffect(() => {
    for (const src of Object.values(KLIP)) {
      const a = new Audio(src);
      a.preload = "auto";
    }
  }, []);

  useEffect(() => {
    if (selesai && main) void simpan();
  }, [selesai, main, simpan]);

  useEffect(() => () => audio.current?.pause(), []);

  function putar() {
    if (selesai) setT(0);
    if (!mulai || selesai) {
      setMulai(true);
      sesi.current = mulaiSesi("mini");
    }
    setMain(true);
  }

  function jeda() {
    setMain(false);
    audio.current?.pause();
  }

  function hentikan() {
    jeda();
    if (mulai) void simpan();
    setT(0);
    setMulai(false);
  }

  const label = !mulai
    ? "Siap?"
    : selesai
      ? "Selesai"
      : k.fase === "tarik"
        ? "Tarik napas"
        : "Embuskan";
  const instruksi = !mulai
    ? "Tekan Mulai, lalu ikuti lingkaran: membesar saat menarik napas, mengecil saat mengembuskan."
    : selesai
      ? "Bagus. Bernapaslah kembali seperti biasa dan rasakan tubuh yang lebih tenang."
      : k.fase === "tarik"
        ? "Tarik napas perlahan lewat hidung, perut mengembang lembut."
        : "Embuskan lewat mulut yang sedikit mengerucut, perut mengempis.";
  const sisa = Math.max(0, Math.ceil(DURASI_MINI - t));

  return (
    <main className="flex flex-col gap-[18px] px-5 pt-8 pb-16 sm:px-16 lg:pt-11">
      <div className="flex flex-col gap-[6px]">
        <h1 className="text-[28px] leading-[1.1] font-extrabold text-plum sm:text-[32px]">Mini-practice</h1>
        <p className="text-[16px] leading-[1.5] text-soft">
          Untuk cemas atau stres mendadak, kapan saja: 3–5 siklus napas, 30–60 detik, dengan panduan suara.
        </p>
      </div>
      <div className="flex flex-col items-start gap-[18px] lg:flex-row">
        <section
          className="flex w-full flex-1 flex-col items-center gap-[18px] rounded-[24px] p-7"
          style={{ background: "radial-gradient(ellipse at 50% 45%, #7e2147 0%, #5a1632 55%, #3a0e22 100%)" }}
        >
          <div className="flex items-center gap-[10px]">
            {Array.from({ length: SIKLUS }, (_, i) => {
              const n = i + 1;
              const src =
                mulai && (n < k.siklus || selesai)
                  ? "/figma/siklus-selesai.svg"
                  : mulai && n === k.siklus
                    ? "/figma/siklus-aktif.svg"
                    : "/figma/siklus-belum.svg";
              return <Gambar key={n} src={src} size={14} />;
            })}
            <span className="pl-1 text-[14px] leading-[1.5] font-semibold text-white">
              Siklus {mulai ? k.siklus : 1} dari {SIKLUS}
            </span>
          </div>
          <div className="aspect-square w-full max-w-[340px]">
            <PenandaNapas k={k} mulai={mulai} />
          </div>
          <p
            aria-live="polite"
            className="text-center text-[32px] leading-[1.1] font-extrabold sm:text-[36px]"
            style={{ color: mulai && k.fase === "tarik" ? WARNA.tarik.label : WARNA.embus.label }}
          >
            {label}
          </p>
          <p className="max-w-[460px] text-center text-[17px] leading-[1.5] text-white">{instruksi}</p>
          <div className="flex flex-wrap justify-center gap-[10px]">
            <Button varian="mustard" onClick={berjalan ? jeda : putar}>
              {berjalan ? "Jeda" : selesai ? "Ulangi" : mulai ? "Lanjutkan" : "Mulai"}
            </Button>
            <Button varian="outline-terang" onClick={hentikan} disabled={!mulai}>
              Hentikan
            </Button>
          </div>
          <p className="text-[13px] leading-[1.5] text-white/75">
            Sisa 0:{String(sisa).padStart(2, "0")} · pola lembut 4 : 6 · panduan suara
          </p>
        </section>

        <aside className="flex w-full flex-col gap-[14px] lg:w-[440px] lg:shrink-0">
          <section className="flex flex-col gap-3 rounded-[20px] border border-line bg-card p-5 shadow-kartu">
            <div>
              <Pill>30–60 detik</Pill>
            </div>
            <h2 className="text-[22px] leading-[1.15] font-extrabold text-plum">Napas singkat saat cemas datang</h2>
            <p className="text-[15px] leading-[1.5] text-soft">
              Bisa dilakukan di ruang tunggu, sebelum kemoterapi, atau kapan pun rasa cemas muncul.
            </p>
            <ol>
              <Poin nomor={1} pertama>
                Duduk senyaman mungkin, bahu dilemaskan.
              </Poin>
              <Poin nomor={2}>
                Ikuti lingkaran dan suara panduan: tarik lewat hidung 4 detik, embus lewat mulut 6 detik.
              </Poin>
              <Poin nomor={3}>Ulangi 3–5 siklus napas.</Poin>
              <Poin nomor={4}>Bila pikiran cemas muncul, sadari, lalu kembali ke napas.</Poin>
            </ol>
          </section>
          <section className="flex flex-col gap-3 rounded-[20px] border border-line bg-card p-5 shadow-kartu">
            <h2 className="text-[18px] leading-[1.2] font-bold text-plum">Kapan dipakai</h2>
            <div className="flex flex-wrap gap-2">
              {["Menjelang kemoterapi", "Menunggu kontrol", "Cemas mendadak"].map((x) => (
                <span key={x} className="rounded-full bg-blush px-3 py-[6px] text-[13px] font-semibold text-plum">
                  {x}
                </span>
              ))}
            </div>
          </section>
          <ButtonLink href="/latihan" varian="outline" className="w-full">
            Kembali ke Ruang Latihan
          </ButtonLink>
        </aside>
      </div>
    </main>
  );
}
