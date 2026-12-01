import Cookies from "js-cookie";

/** JWT stored by Login in the `token` cookie (js-cookie). */
export function getJwtFromCookie(): string | undefined {
  const t = Cookies.get("token");
  if (!t || t === "undefined" || t === "null") return undefined;
  return t.trim() || undefined;
}

export function hasClientAuthSession(): boolean {
  const id = Cookies.get("userID");
  return Boolean(id && id !== "undefined" && getJwtFromCookie());
}

export function safeNextPath(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const path = raw.trim();
  if (!path.startsWith("/") || path.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(path)) return null;
  return path;
}

export function clearClientAuthSession(): void {
  for (const key of ["userID", "userName", "token"]) {
    Cookies.remove(key, { path: "/" });
  }
}

export function setClientAuthSession(
  id: string,
  name: string,
  token: string,
  rememberMe: boolean
): void {
  const opts = { expires: rememberMe ? 30 : 7, path: "/", sameSite: "lax" as const };
  Cookies.set("userID", id, opts);
  Cookies.set("userName", name, opts);
  Cookies.set("token", token, opts);
}

export function bearerAuthHeaders(): Record<string, string> | undefined {
  const token = getJwtFromCookie();
  return token ? { Authorization: `Bearer ${token}` } : undefined;
}
