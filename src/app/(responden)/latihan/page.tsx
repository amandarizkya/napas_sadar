import type { Metadata } from "next";
import { getResponden } from "@/lib/data";
import { sesiBelumDiary } from "@/lib/rekap";
import { RuangLatihan } from "./ruang-latihan";

export const metadata: Metadata = { title: "Ruang Latihan · Mindful Breathing Exercise" };

export default async function LatihanPage() {
  const { sesi } = await getResponden();
  const tertunda = sesiBelumDiary(sesi);
  return <RuangLatihan diaryTertunda={tertunda && tertunda.ketuntasan > 0 ? tertunda.id : null} />;
}
