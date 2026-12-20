import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/* Halaman yang hanya boleh dibuka setelah masuk. */
const PROTECTED = ["/latihan", "/e-diary", "/riwayat", "/daftar/berhasil", "/admin"];
const AUTH_PAGES = ["/masuk", "/daftar"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const path = request.nextUrl.pathname;

  // Supabase belum diatur, atau mode contoh: halaman tetap bisa dibuka.
  const demo = process.env.NODE_ENV === "development" && process.env.MBE_DEMO === "1";
  if (demo || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return response;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v as string));
        },
      },
    },
  );

  // Memperbarui sesi bila perlu, sekaligus memeriksa apakah pengguna sudah masuk.
  const { data } = await supabase.auth.getClaims();
  const signedIn = !!data?.claims;
  const ke = (pathname: string) => {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    url.search = "";
    return NextResponse.redirect(url);
  };

  if (path === "/") return ke(signedIn ? "/latihan" : "/masuk");
  if (path === "/admin/masuk") return response;
  if (!signedIn && PROTECTED.some((p) => path === p || path.startsWith(p + "/"))) {
    return ke(path.startsWith("/admin") ? "/admin/masuk" : "/masuk");
  }
  if (signedIn && AUTH_PAGES.includes(path)) return ke("/latihan");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|figma/|video/|audio/|.*\\.svg$).*)"],
};
