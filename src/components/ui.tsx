import Link from "next/link";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

/* Komponen dari Figma "Komponen & Warna": Button (Primary/Mustard/Outline), Pill, Badge Tahap, Nav Item. */

export type Varian = "primary" | "mustard" | "outline" | "outline-terang";

const varianKelas: Record<Varian, string> = {
  primary: "bg-band text-white hover:bg-[#6a1a35]",
  mustard: "bg-mustard text-on-mustard hover:bg-[#efb93d]",
  outline: "border-2 border-plum text-plum hover:bg-blush",
  "outline-terang": "border-2 border-white/60 text-white hover:bg-white/10",
};

const dasar =
  "inline-flex items-center justify-center gap-2 rounded-full px-[22px] py-[14px] text-[16px] font-bold leading-none whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-berry disabled:cursor-not-allowed disabled:opacity-60";

export function Button({
  varian = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { varian?: Varian }) {
  return <button className={`${dasar} ${varianKelas[varian]} ${className}`} {...props} />;
}

export function ButtonLink({
  varian = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { varian?: Varian }) {
  return <Link className={`${dasar} ${varianKelas[varian]} ${className}`} {...props} />;
}

export function Pill({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-full bg-mustard px-[14px] py-[6px] text-[13px] font-bold whitespace-nowrap text-on-mustard ${className}`}
    >
      {children}
    </span>
  );
}

export const WARNA_TAHAP = ["", "bg-berry", "bg-gold", "bg-leaf", "bg-band"] as const;

export function BadgeTahap({ tahap, isi, className = "" }: { tahap: 1 | 2 | 3 | 4; isi?: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-[10px] px-[12px] py-[4px] text-[15px] font-extrabold text-white ${WARNA_TAHAP[tahap]} ${className}`}
    >
      {isi ?? tahap}
    </span>
  );
}

export function StatusPill({ kelas, children }: { kelas: string; children: ReactNode }) {
  return (
    <span className={`inline-flex shrink-0 rounded-full px-[10px] py-[4px] text-[12px] leading-[1.3] font-bold whitespace-nowrap ${kelas}`}>
      {children}
    </span>
  );
}

export function Kartu({
  children,
  className = "",
  as: Tag = "section",
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "form" | "article";
}) {
  return (
    <Tag className={`rounded-[20px] border border-line bg-card p-5 shadow-kartu ${className}`}>{children}</Tag>
  );
}

export function JudulKartu({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`text-[18px] leading-[1.2] font-bold text-plum ${className}`}>{children}</h2>;
}

/* Gambar SVG dari Figma di /public/figma. */
export function Gambar({
  src,
  size,
  w,
  h,
  className = "",
  alt = "",
  style,
}: {
  style?: CSSProperties;
  src: string;
  size?: number;
  w?: number;
  h?: number;
  className?: string;
  alt?: string;
}) {
  const width = w ?? size;
  const height = h ?? size;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={width} height={height} className={`block shrink-0 ${className}`} style={style} />
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="flex shrink-0 items-center gap-[10px] rounded-[14px] bg-card py-[6px] pr-[14px] pl-[8px]"
    >
      <Gambar src="/figma/logomark.svg" size={34} />
      <span className="text-[17px] leading-[1.2] font-extrabold text-berry sm:text-[19px]">
        Mindful Breathing Exercise
      </span>
    </Link>
  );
}

export function Footer({ admin = false }: { admin?: boolean }) {
  return (
    <footer className="mt-auto flex flex-col gap-2 border-t border-line bg-bg px-5 py-7 text-[13px] leading-[1.5] text-soft sm:px-16 lg:flex-row lg:justify-between">
      {admin ? (
        <p>Mindful Breathing Exercise · Halaman admin peneliti · Data responden bersifat rahasia.</p>
      ) : (
        <>
          <p>
            Mindful Breathing Exercise · Intervensi penelitian skripsi Jurusan Keperawatan, Poltekkes Kemenkes
            Yogyakarta
          </p>
          <p>Bukan pengganti pengobatan. Tetap ikuti anjuran dokter Anda.</p>
        </>
      )}
    </footer>
  );
}

/* Kolom isian (Figma "Isian · …"). */
export function Field({
  label,
  id,
  ikon,
  ...props
}: ComponentProps<"input"> & { label: string; id: string; ikon?: ReactNode }) {
  return (
    <label htmlFor={id} className="flex w-full flex-col gap-[6px]">
      <span className="text-[15px] leading-[1.5] font-semibold text-ink">{label}</span>
      <span className="relative flex">
        <input
          id={id}
          className="w-full rounded-[12px] border-[1.5px] border-line bg-bg px-[14px] py-[13px] text-[16px] leading-[1.5] text-ink outline-none transition-colors placeholder:text-soft focus:border-berry"
          {...props}
        />
        {ikon}
      </span>
    </label>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="w-full rounded-[12px] bg-blush px-[14px] py-[10px] text-[14px] leading-[1.5] text-plum">
      {message}
    </p>
  );
}

/* Poin bernomor di kartu panduan (Figma "Poin n"). */
export function Poin({ nomor, children, pertama }: { nomor: number; children: ReactNode; pertama?: boolean }) {
  return (
    <li className={`flex items-start gap-3 py-[10px] ${pertama ? "" : "border-t border-line"}`}>
      <span className="flex size-[28px] shrink-0 items-center justify-center rounded-[14px] bg-blush text-[13px] font-bold text-berry">
        {nomor}
      </span>
      <p className="flex-1 text-[15px] leading-[1.5] text-ink">{children}</p>
    </li>
  );
}
