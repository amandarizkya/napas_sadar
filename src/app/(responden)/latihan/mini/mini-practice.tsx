"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button, ButtonLink, Gambar, Pill, Poin } from "@/components/ui";
import { DURASI_MINI } from "@/lib/program";
import { mulaiSesi, simpanProgres } from "../../actions";

/* Mini-practice (Figma 09): 4 siklus pola lembut 4 : 6 dengan panduan suara. */

const TARIK = 4;
const EMBUS = 6;
const SIKLUS = DURASI_MINI / (TARIK + EMBUS); // 4

function keadaan(t: number) {
  const ke = Math.min(SIKLUS - 1, Math.floor(t / (TARIK + EMBUS)));
  const dalam = t - ke * (TARIK + EMBUS);
  if (t >= DURASI_MINI) return { siklus: SIKLUS, fase: "selesai" as const, sisa: 0, skala: 0.72 };
  if (dalam < TARIK) {
    const p = dalam / TARIK;
    return { siklus: ke + 1, fase: "tarik" as const, sisa: Math.ceil(TARIK - dalam), skala: 0.72 + 0.28 * ease(p) };
  }
  const p = (dalam - TARIK) / EMBUS;
  return { siklus: ke + 1, fase: "embus" as const, sisa: Math.ceil(TARIK + EMBUS - dalam), skala: 1 - 0.28 * ease(p) };
}

function ease(x: number) {
  return 0.5 - Math.cos(Math.PI * Math.min(1, Math.max(0, x))) / 2;
}

function bicara(teks: string) {
  if (typeof speechSynthesis === "undefined") return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(teks);
  u.lang = "id-ID";
  u.rate = 0.85;
  const v = speechSynthesis.getVoices().find((x) => x.lang.startsWith("id"));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

export function MiniPractice() {
  const [t, setT] = useState(0);
  const [main, setMain] = useState(false);
  const [mulai, setMulai] = useState(false);
  const sesi = useRef<Promise<number | null> | null>(null);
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

  // Panduan suara setiap pergantian fase
  const fasePanduan = main ? `${k.siklus}-${k.fase}` : "";
  useEffect(() => {
    if (!fasePanduan) return;
    const fase = fasePanduan.split("-")[1];
    if (fase === "tarik") bicara("Tarik napas lewat hidung");
    else if (fase === "embus") bicara("Embuskan perlahan lewat mulut");
    else if (fase === "selesai") bicara("Bagus. Kembali bernapas biasa.");
  }, [fasePanduan]);

  useEffect(() => {
    if (selesai && main) void simpan();
  }, [selesai, main, simpan]);

  useEffect(() => () => {
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  }, []);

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
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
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
      : `${k.fase === "tarik" ? "Tarik napas" : "Embuskan"} · ${k.sisa}`;
  const instruksi = !mulai
    ? "Tekan Mulai, lalu ikuti lingkaran: membesar saat menarik napas, mengecil saat mengembuskan."
    : selesai
      ? "Bagus. Bernapaslah kembali seperti biasa dan rasakan tubuh yang lebih tenang."
      : k.fase === "tarik"
        ? "Tarik napas perlahan lewat hidung, rasakan perut mengembang."
        : "Embuskan perlahan lewat mulut, biarkan bahu ikut turun dan rileks.";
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
        <section className="flex w-full flex-1 flex-col items-center gap-[18px] rounded-[24px] bg-band p-7">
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
            <Gambar
              src="/figma/penanda-tempo-mini.svg"
              size={340}
              className="napas-skala size-full"
              style={{ transform: `scale(${mulai ? k.skala : 0.86})` }}
            />
          </div>
          <p aria-live="polite" className="text-center text-[32px] leading-[1.1] font-extrabold text-mustard sm:text-[36px]">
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
