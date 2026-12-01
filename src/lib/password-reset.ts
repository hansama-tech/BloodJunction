import { createHash, randomBytes } from "node:crypto";
import { db } from "../../db/connect";

export const PASSWORD_RESET_TTL_MINUTES = 30;

function tokenDigest(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createPasswordReset() {
  const token = randomBytes(32).toString("hex");
  const expiresAt = Date.now() + PASSWORD_RESET_TTL_MINUTES * 60_000;
  return { token, storedToken: `${tokenDigest(token)}:${expiresAt}` };
}

export async function findActivePasswordReset(token: unknown) {
  if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) return null;
  const prefix = `${tokenDigest(token)}:`;
  const account = await db.user.findFirst({
    where: { passResToken: { startsWith: prefix } },
    select: { id: true, passResToken: true },
  });
  if (!account?.passResToken) return null;
  const expiresAt = Number(account.passResToken.slice(prefix.length));
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Date.now()) return null;
  return { id: account.id, storedToken: account.passResToken, expiresAt };
}
