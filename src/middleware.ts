import { NextResponse, type NextRequest } from "next/server";
import { verifySessionToken, COOKIE_NAME } from "@/lib/session";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE_NAME)?.value;
  const user = token ? await verifySessionToken(token) : null;

  // 1. Redirect already-authenticated users away from login/signup to their role workspace
  if (user && (pathname === "/login" || pathname === "/signup")) {
    const destination = user.role === "customer" ? "/portal" : "/investigations";
    return NextResponse.redirect(new URL(destination, req.url));
  }

  // 2. Protect internal workspaces: /investigations, /directory, /policies, /intelligence
  const isInternalWorkspace =
    pathname.startsWith("/investigations") ||
    pathname.startsWith("/directory") ||
    pathname.startsWith("/policies") ||
    pathname.startsWith("/intelligence");

  if (isInternalWorkspace) {
    // Unauthenticated -> redirect to login with return path
    if (!user) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Customer role is strictly forbidden from internal operational workspaces
    if (user.role === "customer") {
      return NextResponse.redirect(new URL("/portal", req.url));
    }

    // Intelligence & Governance workspace is reserved for administrator role
    if (pathname.startsWith("/intelligence") && user.role !== "administrator") {
      return NextResponse.redirect(new URL("/investigations", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/investigations/:path*",
    "/directory/:path*",
    "/policies/:path*",
    "/intelligence/:path*",
    "/login",
    "/signup",
  ],
};
