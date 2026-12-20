import { Footer, Logo } from "@/components/ui";

/* Tata letak 01a · Masuk, 01b · Daftar, 01c · Pendaftaran berhasil. */
export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <header className="flex items-center border-b border-line px-5 py-3 sm:px-16">
        <Logo href="/masuk" />
      </header>
      {children}
      <Footer />
    </div>
  );
}
