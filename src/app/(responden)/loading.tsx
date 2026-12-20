/* Tampil seketika saat berpindah halaman, supaya klik terasa langsung direspons. */
export default function Memuat() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4" role="status" aria-live="polite">
      <span className="size-12 animate-spin rounded-full border-4 border-blush border-t-berry" />
      <p className="text-[15px] font-semibold text-soft">Memuat…</p>
    </div>
  );
}
