import { verifyToken } from "@/lib/auth";

export type AuthUser = { id: string; email?: string };

export function getAuthUserFromRequest(req: Request): AuthUser | null {
  const authHeader = req.headers.get("Authorization") || req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;

  const token = authHeader.split(" ")[1];
  const decoded = verifyToken(token) as any;
  if (!decoded || !decoded.id) return null;

  return { id: decoded.id, email: decoded.email };
}

