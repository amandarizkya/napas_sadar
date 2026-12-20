import type { Metadata } from "next";
import { MiniPractice } from "./mini-practice";

export const metadata: Metadata = { title: "Mini-practice · Mindful Breathing Exercise" };

export default function MiniPage() {
  return <MiniPractice />;
}
