// ============================================================
// Cybertrunk Investment – Next.js Middleware (Route Protection)
// ============================================================

import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const isLoggedIn = !!session?.user;
  const userRole = (session?.user as { role?: string } | undefined)?.role;

  // ─── Admin routes ─────────────────────────────────────────
  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      // Not logged in → send to login
      return NextResponse.redirect(new URL("/login", req.url));
    }
    if (userRole !== "admin") {
      // Logged in but not admin → send to their dashboard
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  // ─── Dashboard routes ─────────────────────────────────────
  const protectedRoutes = [
    "/dashboard",
    "/investments",
    "/wallet",
    "/profile",
  ];
  if (protectedRoutes.some((r) => pathname.startsWith(r))) {
    if (!isLoggedIn) {
      const callbackUrl = encodeURIComponent(pathname);
      return NextResponse.redirect(
        new URL(`/login?callbackUrl=${callbackUrl}`, req.url)
      );
    }
  }

  // ─── Auth routes: redirect logged-in users ─────────────────
  if ((pathname === "/login" || pathname === "/register") && isLoggedIn) {
    const dest = userRole === "admin" ? "/admin" : "/dashboard";
    return NextResponse.redirect(new URL(dest, req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.svg$).*)",
  ],
};
