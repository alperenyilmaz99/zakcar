import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { canonicalPathname, localizeHref, localeFromPath } from "@/lib/localized-paths";

export function middleware(request: NextRequest) {
  const canonical = canonicalPathname(request.nextUrl.pathname);
  const moved: Record<string, string> = {
    "/istanbul-3-havalimani-arac-kiralama": "/istanbul-havalimani-arac-kiralama",
    "/iga-havalimani-kredi-kartsiz-arac-kiralama": "/istanbul-havalimani-kredi-kartsiz-arac-kiralama",
  };
  const nextPath = moved[canonical];
  if (nextPath) {
    const url = request.nextUrl.clone();
    url.pathname = localizeHref(nextPath, localeFromPath(request.nextUrl.pathname) ?? "tr");
    return NextResponse.redirect(url, 301);
  }
  if (canonical === request.nextUrl.pathname) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = canonical;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|api|panel|assets|favicon.ico|.*\\..*).*)"],
};
