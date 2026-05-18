import { NextResponse } from "next/server";

const ADMIN_REALM = 'Basic realm="BloodJunction Admin Panel"';

/** Validates HTTP Basic credentials (same as /admin middleware). */
export function verifyAdminBasicAuth(req: Request): boolean {
  const validUsername = process.env.ADMIN_USERNAME;
  const validPassword = process.env.ADMIN_PASSWORD;

  if (!validUsername || !validPassword) {
    return false;
  }

  const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");
  if (!authHeader?.startsWith("Basic ")) {
    return false;
  }

  const base64Credentials = authHeader.split(" ")[1];
  if (!base64Credentials) return false;

  try {
    const credentials = Buffer.from(base64Credentials, "base64").toString("utf-8");
    const colon = credentials.indexOf(":");
    if (colon === -1) return false;
    const username = credentials.slice(0, colon);
    const password = credentials.slice(colon + 1);
    return username === validUsername && password === validPassword;
  } catch {
    return false;
  }
}

export function adminUnauthorizedResponse(): NextResponse {
  return new NextResponse("Unauthorized: Admin access required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": ADMIN_REALM,
    },
  });
}

/** Returns a 401 response if not admin; otherwise null (caller may proceed). */
export function requireAdmin(req: Request): NextResponse | null {
  if (verifyAdminBasicAuth(req)) {
    return null;
  }
  return adminUnauthorizedResponse();
}

export const ADMIN_PROTECTED_API_PREFIXES = [
  "/api/bloodbank/status",
  "/api/event/status",
  "/api/blogs/status",
  "/api/news/status",
] as const;

export function isAdminProtectedApiPath(pathname: string): boolean {
  return ADMIN_PROTECTED_API_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}
