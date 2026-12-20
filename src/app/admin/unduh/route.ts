import ExcelJS from "exceljs";
import { getDetailResponden, getSemuaResponden } from "@/lib/data";
import { JENIS_LABEL_ADMIN, formatJam, hariIni, labelKetenangan, tanggalWIB } from "@/lib/program";
import { ringkas, STATUS_LABEL, tuntas, type Profil, type Sesi } from "@/lib/rekap";

/* Unduh data (Excel): semua responden, atau satu responden dengan ?id=. Hanya admin. */
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  let profil: Profil[];
  let sesi: Sesi[];
  if (id) {
    const d = await getDetailResponden(id);
    if (!d) return new Response("Responden tidak ditemukan", { status: 404 });
    profil = [d.profil];
    sesi = d.sesi;
  } else {
    ({ profil, sesi } = await getSemuaResponden());
  }

  const wb = new ExcelJS.Workbook();
  wb.creator = "Mindful Breathing Exercise";
  wb.created = new Date();
  const nama = new Map(profil.map((p) => [p.id, p]));

  const ws = wb.addWorksheet("Responden");
  ws.columns = [
    { header: "Kode responden", key: "kode", width: 16 },
    { header: "Nama", key: "nama", width: 26 },
    { header: "No. WhatsApp", key: "wa", width: 16 },
    { header: "Tanggal lahir", key: "lahir", width: 14 },
    { header: "Kelompok", key: "kelompok", width: 12 },
    { header: "Mulai program", key: "mulai", width: 14 },
    { header: "Minggu ke-", key: "minggu", width: 10 },
    { header: "Sesi tuntas", key: "tuntas", width: 11 },
    { header: "Sesi video dibuka", key: "video", width: 16 },
    { header: "Rata-rata ketuntasan video (%)", key: "rata", width: 16 },
    { header: "Mini-practice", key: "mini", width: 12 },
    { header: "Ketenangan terakhir", key: "tenang", width: 18 },
    { header: "Status", key: "status", width: 16 },
    { header: "PSS-10 pre", key: "pss_pre", width: 10 },
    { header: "PSS-10 post", key: "pss_post", width: 10 },
    { header: "Brief COPE pre", key: "cope_pre", width: 12 },
    { header: "Brief COPE post", key: "cope_post", width: 12 },
  ];
  for (const p of profil) {
    const r = ringkas(p, sesi.filter((s) => s.user_id === p.id));
    ws.addRow({
      kode: p.kode_responden,
      nama: p.nama,
      wa: p.whatsapp,
      lahir: p.tanggal_lahir,
      kelompok: p.kelompok,
      mulai: p.mulai_program,
      minggu: r.minggu,
      tuntas: r.sesiTuntas,
      video: r.jumlahSesiVideo,
      rata: r.rataKetuntasan,
      mini: r.jumlahMini,
      tenang: r.ketenanganTerakhir ? `${r.ketenanganTerakhir} · ${labelKetenangan(r.ketenanganTerakhir)}` : "",
      status: STATUS_LABEL[r.status],
      pss_pre: p.pss_pre,
      pss_post: p.pss_post,
      cope_pre: p.cope_pre,
      cope_post: p.cope_post,
    });
  }

  const wl = wb.addWorksheet("Log latihan");
  wl.columns = [
    { header: "Kode responden", key: "kode", width: 16 },
    { header: "Nama", key: "nama", width: 26 },
    { header: "Tanggal", key: "tgl", width: 12 },
    { header: "Jam mulai", key: "mulai", width: 10 },
    { header: "Akses terakhir", key: "akhir", width: 12 },
    { header: "Jenis", key: "jenis", width: 16 },
    { header: "Detik ditonton", key: "detik", width: 12 },
    { header: "Ketuntasan video (%)", key: "ketuntasan", width: 14 },
    { header: "Selesai latihan", key: "selesai", width: 13 },
    { header: "Tuntas (≥80% + e-Diary)", key: "tuntas", width: 16 },
    { header: "Ketenangan (1–5)", key: "tenang", width: 14 },
    { header: "Label ketenangan", key: "label", width: 16 },
    { header: "Catatan", key: "catatan", width: 50 },
  ];
  for (const s of [...sesi].sort((a, b) => a.mulai.localeCompare(b.mulai))) {
    const p = nama.get(s.user_id);
    wl.addRow({
      kode: p?.kode_responden,
      nama: p?.nama,
      tgl: tanggalWIB(s.mulai),
      mulai: formatJam(s.mulai),
      akhir: formatJam(s.akses_terakhir),
      jenis: JENIS_LABEL_ADMIN[s.jenis],
      detik: s.ditonton_detik,
      ketuntasan: s.ketuntasan,
      selesai: s.jenis === "mini" ? "" : s.selesai_latihan ? "Ya" : "Belum",
      tuntas: tuntas(s) ? "Ya" : "Tidak",
      tenang: s.ketenangan,
      label: labelKetenangan(s.ketenangan),
      catatan: s.catatan,
    });
  }

  for (const sheet of [ws, wl]) {
    sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF7B1F3E" } };
    sheet.views = [{ state: "frozen", ySplit: 1 }];
  }

  const buf = await wb.xlsx.writeBuffer();
  const berkas = id
    ? `mbe-${(profil[0]!.kode_responden ?? "responden").toLowerCase()}-${hariIni()}.xlsx`
    : `mbe-data-responden-${hariIni()}.xlsx`;
  return new Response(buf as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${berkas}"`,
      "Cache-Control": "no-store",
    },
  });
}
