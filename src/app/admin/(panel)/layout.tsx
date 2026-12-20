import { keluarAdmin } from "@/app/(auth)/actions";
import { AdminHeader } from "@/components/admin-header";
import { Navigasi } from "@/components/nav";
import { Footer } from "@/components/ui";
import { getAdmin } from "@/lib/data";
import { namaPanggilan } from "@/lib/program";

const MENU = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/responden", label: "Data Responden" },
];

export default async function PanelLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const admin = await getAdmin();
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <AdminHeader>
        <div className="hidden flex-1 lg:block" />
        <div className="order-last w-full lg:order-none lg:w-auto">
          <Navigasi items={MENU} />
        </div>
        <div className="ml-auto flex items-center gap-4 lg:ml-0">
          <span className="text-[14px] leading-[1.5] font-semibold text-ink">{namaPanggilan(admin.nama)}</span>
          <form action={keluarAdmin}>
            <button type="submit" className="text-[14px] leading-[1.5] font-semibold text-berry hover:underline">
              Keluar
            </button>
          </form>
        </div>
      </AdminHeader>
      {children}
      <Footer admin />
    </div>
  );
}
