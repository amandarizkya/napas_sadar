import type { ReactNode } from "react";
import { Logo } from "@/components/ui";

/* Header admin (Figma 52:79 / 52:109): logo + label "Admin". */
export function AdminHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-5 py-3 sm:px-16 lg:flex-nowrap">
      <div className="flex items-center gap-3">
        <Logo href="/admin" />
        <span className="rounded-[8px] bg-band px-[10px] py-[5px] text-[13px] leading-[1.2] font-bold text-white">
          Admin
        </span>
      </div>
      {children}
    </header>
  );
}
