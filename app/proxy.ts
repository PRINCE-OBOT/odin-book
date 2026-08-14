import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/app/lib/auth";

const PROTECTED_ROUTES = ["/profile", "/feed"];
const AUTH_ROUTES = ["/login", "/sign-up"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;

  const isProtected = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route)
  );
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  const payload = token ? await verifyToken(token) : null;

  console.log("request.url", request.url);
  // Not logged in, trying to hit a protected route → send to login
  if (isProtected && !payload) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Already logged in, trying to hit login/register → send to dashboard
  if (isAuthRoute && payload) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Attach user id to headers so Server Components/Route Handlers can read it
  const response = NextResponse.next();
  if (payload) {
    response.headers.set("x-user-id", payload.userId);
  }
  return response;
}

export const config = {
  matcher: ["/profile/:path*", "/feed/:path*", "/login", "/sign-up"]
};
