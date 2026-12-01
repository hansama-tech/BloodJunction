import { NextResponse } from "next/server";

const ADMIN_REALM = 'Basic realm="BloodJunction Admin Panel"';

/** Validates HTTP Basic credentials (same as /admin middleware). */
export function verifyAdminBasicAuth(req: Pick<Request, "headers">): boolean {
  const validUsername = process.env.ADMIN_USERNAME;
  const validPassword = process.env.ADMIN_PASSWORD;

  if (!validUsername || !validPassword) {
    return false;
  }

  const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");
  const base64Credentials = authHeader?.match(/^Basic ([\w+/]+={0,2})$/i)?.[1];
  if (!base64Credentials) return false;

  try {
    const credentials = new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(atob(base64Credentials), (byte) => byte.charCodeAt(0)));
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
      "Cache-Control": "private, no-store",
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
  return pathname === "/api/admin" || pathname.startsWith("/api/admin/") || ADMIN_PROTECTED_API_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}
