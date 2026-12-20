import { keluar } from "@/app/(auth)/actions";
import { Navigasi } from "@/components/nav";
import { Footer, Logo } from "@/components/ui";
import { getResponden } from "@/lib/data";
import { namaPanggilan } from "@/lib/program";

const MENU = [
  { href: "/latihan", label: "Ruang Latihan" },
  { href: "/e-diary", label: "e-Diary" },
  { href: "/riwayat", label: "Riwayat & Bantuan" },
];

/* Header responden (Figma 9:17): logo, navigasi, nama, Keluar. */
export default async function RespondenLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { profil } = await getResponden();
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-5 py-3 sm:px-16 lg:min-h-[125px] lg:flex-nowrap">
        <Logo href="/latihan" />
        <div className="hidden flex-1 lg:block" />
        <div className="order-last w-full lg:order-none lg:w-auto">
          <Navigasi items={MENU} />
        </div>
        <div className="ml-auto flex items-center gap-4 lg:ml-0">
          <span className="text-[14px] leading-[1.5] font-semibold text-ink">{namaPanggilan(profil.nama)}</span>
          <form action={keluar}>
            <button type="submit" className="text-[14px] leading-[1.5] font-semibold text-berry hover:underline">
              Keluar
            </button>
          </form>
        </div>
      </header>
      {children}
      <Footer />
    </div>
  );
}
