import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow access to login and public routes without authentication
  if (pathname === "/login" || pathname.startsWith("/public")) {
    return NextResponse.next();
  }

  // Check for authentication cookie/session
  const authenticatedUser = request.cookies.get("authenticatedUser");

  // If not authenticated and trying to access protected routes, redirect to login
  if (!authenticatedUser && pathname !== "/login") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (public files)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|models).*)",
  ],
};
