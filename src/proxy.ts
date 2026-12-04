import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/cookie-names";

/**
 * Sends visitors without a login cookie to the login page before any admin
 * page is rendered. The real check is requireAdmin(), in every page and action.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const reading = request.method === "GET" || request.method === "HEAD";
  if (reading && pathname !== "/admin/login" && !request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
