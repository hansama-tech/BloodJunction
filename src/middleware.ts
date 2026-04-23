import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  // Only protect /admin routes
  if (!request.nextUrl.pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  const authHeader = request.headers.get("authorization");

  if (authHeader) {
    // Authorization: Basic <base64(username:password)>
    const base64Credentials = authHeader.split(" ")[1];
    const credentials = Buffer.from(base64Credentials, "base64").toString("utf-8");
    const [username, password] = credentials.split(":");

    const validUsername = process.env.ADMIN_USERNAME;
    const validPassword = process.env.ADMIN_PASSWORD;

    if (username === validUsername && password === validPassword) {
      return NextResponse.next(); // ✅ Authorized — allow through
    }
  }

  // ❌ Not authorized — show browser native login dialog
  return new NextResponse("Unauthorized: Admin access required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="BloodJunction Admin Panel"',
    },
  });
}

export const config = {
  // Apply middleware only to /admin and its sub-paths
  matcher: ["/admin", "/admin/:path*"],
};
