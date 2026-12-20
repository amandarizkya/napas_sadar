"use client";

import { useActionState, useState } from "react";
import { Button, FormError } from "@/components/ui";
import { simpanSkor, type SkorState } from "@/app/admin/actions";

type Nilai = { pss_pre: number | null; pss_post: number | null; cope_pre: number | null; cope_post: number | null };

const ISIAN: { k: keyof Nilai; label: string; min: number; max: number }[] = [
  { k: "pss_pre", label: "PSS-10 pre-test", min: 0, max: 40 },
  { k: "pss_post", label: "PSS-10 post-test", min: 0, max: 40 },
  { k: "cope_pre", label: "Brief COPE pre-test", min: 21, max: 84 },
  { k: "cope_post", label: "Brief COPE post-test", min: 21, max: 84 },
];

export function FormSkor({ id, nilai }: { id: string; nilai: Nilai }) {
  const [buka, setBuka] = useState(false);
  const [state, action, pending] = useActionState<SkorState, FormData>(async (p, f) => {
    const hasil = await simpanSkor(p, f);
    if (hasil.ok) setBuka(false);
    return hasil;
  }, {});

  if (!buka)
    return (
      <Button varian="outline" className="px-4 py-[10px] text-[14px]" onClick={() => setBuka(true)}>
        {nilai.pss_post == null ? "Isi skor post-test" : "Ubah skor"}
      </Button>
    );

  return (
    <form action={action} className="flex w-full flex-col gap-3 rounded-[16px] bg-bg p-4">
      <input type="hidden" name="id" value={id} />
      <div className="grid grid-cols-2 gap-3">
        {ISIAN.map((x) => (
          <label key={x.k} className="flex flex-col gap-1 text-[13px] font-semibold text-ink">
            {x.label} ({x.min}–{x.max})
            <input
              type="number"
              name={x.k}
              min={x.min}
              max={x.max}
              step={1}
              defaultValue={nilai[x.k] ?? ""}
              className="rounded-[10px] border-[1.5px] border-line bg-card px-3 py-2 text-[15px] outline-none focus:border-berry"
            />
          </label>
        ))}
      </div>
      <FormError message={state.error} />
      <div className="flex gap-2">
        <Button type="submit" disabled={pending} className="px-4 py-[10px] text-[14px]">
          {pending ? "Menyimpan…" : "Simpan skor"}
        </Button>
        <Button type="button" varian="outline" className="px-4 py-[10px] text-[14px]" onClick={() => setBuka(false)}>
          Batal
        </Button>
      </div>
    </form>
  );
}
