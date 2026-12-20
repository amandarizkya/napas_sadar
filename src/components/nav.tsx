"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type ItemNav = { href: string; label: string };

/* Nav Item (Figma 3:92): aktif = latar band + teks putih. */
export function Navigasi({ items }: { items: ItemNav[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Menu utama" className="flex gap-1 overflow-x-auto">
      {items.map((it) => {
        const aktif = path === it.href || path.startsWith(it.href + "/");
        return (
          <Link
            key={it.href}
            href={it.href}
            aria-current={aktif ? "page" : undefined}
            className={`shrink-0 rounded-full px-[14px] py-[10px] text-[15px] font-semibold whitespace-nowrap transition-colors ${
              aktif ? "bg-band text-white" : "text-ink hover:bg-card"
            }`}
          >
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
