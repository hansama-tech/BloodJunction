import { db } from "../../db/connect";

const RESERVED = new Set([
  "admin",
  "api",
  "login",
  "blood-bank",
  "bloodbank",
  "bloodbank-panel",
  "add-bloodbank",
  "profile",
  "donate",
  "donation",
  "request-blood",
  "find-blood",
]);

export function isMongoObjectId(value: string): boolean {
  return /^[a-f0-9]{24}$/i.test(value.trim());
}

/** Turn free text into a URL slug segment. */
export function slugifyBloodBankName(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 80);
}

export function normalizeBloodBankSlug(input: string): string {
  return slugifyBloodBankName(input);
}

export function validateBloodBankSlug(slug: string): { ok: true } | { ok: false; message: string } {
  if (!slug) return { ok: false, message: "Friendly URL cannot be empty." };
  if (slug.length < 3) return { ok: false, message: "Use at least 3 characters." };
  if (slug.length > 80) return { ok: false, message: "Maximum 80 characters." };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return { ok: false, message: "Use lowercase letters, numbers, and hyphens only." };
  }
  if (RESERVED.has(slug)) return { ok: false, message: "This URL name is reserved." };
  if (isMongoObjectId(slug)) return { ok: false, message: "This URL name is not allowed." };
  return { ok: true };
}

export function bloodBankPublicPath(bank: { id: string; slug?: string | null }): string {
  return `/blood-bank/${bank.slug || bank.id}`;
}

export async function findBloodBankByIdOrSlug(identifier: string) {
  const key = identifier.trim();
  if (!key) return null;
  if (isMongoObjectId(key)) {
    return db.bloodBank.findFirst({ where: { id: key } });
  }
  return db.bloodBank.findFirst({ where: { slug: key.toLowerCase() } });
}

export async function ensureUniqueBloodBankSlug(base: string, excludeId?: string): Promise<string> {
  const root = slugifyBloodBankName(base) || "blood-bank";
  let candidate = root;
  let n = 2;
  while (true) {
    const existing = await db.bloodBank.findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });
    if (!existing) return candidate;
    candidate = `${root}-${n}`;
    n += 1;
  }
}

export function suggestBloodBankSlug(organization: string, city?: string): string {
  return slugifyBloodBankName([organization, city].filter(Boolean).join(" "));
}
