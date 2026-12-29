import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/auth/constants";

const PROTECTED_PREFIXES = ["/workspace", "/welcome", "/welcome-back"];

/**
 * Next.js 16 Proxy for optimistic session-cookie gating on protected paths.
 * Real cryptographic session, expiry, email verification, and authorization
 * checks always execute server-side in Server Components and Route Handlers.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const hasSessionCookie = Boolean(
    request.cookies.get(AUTH_COOKIE_NAME)?.value
  );

  if (!hasSessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/workspace/:path*", "/welcome/:path*", "/welcome-back/:path*"],
};

