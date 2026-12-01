import { NextRequest, NextResponse } from "next/server";
import {
  adminUnauthorizedResponse,
  isAdminProtectedApiPath,
  verifyAdminBasicAuth,
} from "@/lib/admin-auth";

function requiresAdminAuth(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/") || isAdminProtectedApiPath(pathname);
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!requiresAdminAuth(pathname)) {
    return NextResponse.next();
  }

  if (verifyAdminBasicAuth(request)) {
    const response = NextResponse.next();
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  return adminUnauthorizedResponse();
}

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    "/api/bloodbank/status",
    "/api/event/status",
    "/api/blogs/status",
    "/api/news/status",
    "/api/admin/:path*",
  ],
};
