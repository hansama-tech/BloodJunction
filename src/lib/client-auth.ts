import Cookies from "js-cookie";

/** JWT stored by Login in the `token` cookie (js-cookie). */
export function getJwtFromCookie(): string | undefined {
  const t = Cookies.get("token");
  if (!t || t === "undefined" || t === "null") return undefined;
  return t.trim() || undefined;
}

export function bearerAuthHeaders(): Record<string, string> | undefined {
  const token = getJwtFromCookie();
  return token ? { Authorization: `Bearer ${token}` } : undefined;
}
