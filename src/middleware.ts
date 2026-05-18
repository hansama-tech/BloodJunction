import { NextRequest, NextResponse } from "next/server";
import {
  adminUnauthorizedResponse,
  isAdminProtectedApiPath,
  verifyAdminBasicAuth,
} from "@/lib/admin-auth";

function requiresAdminAuth(pathname: string): boolean {
  return pathname.startsWith("/admin") || isAdminProtectedApiPath(pathname);
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!requiresAdminAuth(pathname)) {
    return NextResponse.next();
  }

  if (verifyAdminBasicAuth(request)) {
    return NextResponse.next();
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
