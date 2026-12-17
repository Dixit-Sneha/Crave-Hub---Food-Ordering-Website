import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSafeCallbackUrl } from "@/lib/safeRedirect";

export async function proxy(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  const { pathname, search } = req.nextUrl;

  const authRoutes = ["/login", "/register"];
  const protectedRoutes = ["/dashboard", "/checkout"];

  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

  if (isAuthRoute && token) {
    const requestedCallback = getSafeCallbackUrl(req.nextUrl.searchParams.get("callbackUrl"), "/dashboard");
    return NextResponse.redirect(new URL(requestedCallback, req.url));
  }

  if (isProtectedRoute && !token) {
    const loginUrl = new URL("/login", req.url);
    const target = `${pathname}${search || ""}`;
    loginUrl.searchParams.set("callbackUrl", target);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
