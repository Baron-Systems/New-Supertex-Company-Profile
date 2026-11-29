import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["en", "ar"];
const SESSION_COOKIE = "nst_admin";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Admin: quick redirect when there is no session cookie.
  // The cookie is fully verified on the server in every admin page and action (lib/auth.ts).
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (pathname !== "/admin/login" && !req.cookies.has(SESSION_COOKIE)) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    return NextResponse.next();
  }

  const first = pathname.split("/")[1];
  if (LOCALES.includes(first)) return NextResponse.next();

  // Arabic is the default language (brand guidelines); English is one click away in the header.
  const url = req.nextUrl.clone();
  url.pathname = `/ar${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // skip Next internals, uploads and any static file (anything with an extension, e.g. /images/building.jpg)
  matcher: ["/((?!_next/|uploads/|.*\\.[A-Za-z0-9]+$).*)"],
};
