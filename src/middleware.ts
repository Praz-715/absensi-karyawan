import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

// Edge-safe middleware: uses ONLY authConfig (no Prisma/bcrypt).
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth?.user;
  const role = req.auth?.user?.role;
  const path = nextUrl.pathname;

  const isAdminArea = path.startsWith("/admin");
  const isWorkerArea = path.startsWith("/worker");
  const isProtected = isAdminArea || isWorkerArea;

  // Unauthenticated → bounce protected areas to login
  if (isProtected && !isLoggedIn) {
    const url = new URL("/login", nextUrl);
    return NextResponse.redirect(url);
  }

  // Role enforcement
  if (isAdminArea && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/worker", nextUrl));
  }
  if (isWorkerArea && role !== "WORKER") {
    return NextResponse.redirect(new URL("/admin", nextUrl));
  }

  // Logged-in users on /login or "/" → their dashboard
  if (isLoggedIn && (path === "/login" || path === "/")) {
    return NextResponse.redirect(
      new URL(role === "ADMIN" ? "/admin" : "/worker", nextUrl)
    );
  }

  return NextResponse.next();
});

export const config = {
  // Exclude API routes, Next internals, and files with extensions.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
