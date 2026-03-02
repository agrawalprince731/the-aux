import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js middleware – lightweight client-side auth guard.
 *
 * We can't validate JWTs here (they're in localStorage, not cookies),
 * so this just protects the routes that should never render for
 * unauthenticated users by checking for a simple flag cookie that
 * the AuthProvider sets after successful login.
 *
 * For MVP: we skip cookie-based gating and let each page's
 * useEffect + store.isAuthenticated handle the redirect to
 * /auth/login gracefully (the mock data still renders).
 *
 * Protected paths will redirect to /auth/login if the `aux_logged_in`
 * cookie is missing.
 */

const PUBLIC_PATHS = [
  "/",
  "/auth/login",
  "/auth/callback",
  "/auth/onboarding",
];

const isPublic = (pathname: string) =>
  PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths, static files, API routes
  if (
    isPublic(pathname) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Check for login flag cookie (set by AuthProvider after login)
  const loggedIn = request.cookies.get("aux_logged_in");
  if (!loggedIn) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/auth/login";
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static files
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
