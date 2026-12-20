import { redirect } from "next/navigation";

/* Tidak ada halaman depan: langsung ke Masuk (proxy mengalihkan ke Ruang Latihan bila sudah masuk). */
export default function Home() {
  redirect("/masuk");
}
