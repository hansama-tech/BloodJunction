/**
 * One-time: assign unique slugs to blood banks that have none.
 * Run after: npx prisma db push
 *
 *   node scripts/backfill-bloodbank-slugs.mjs
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

function slugify(input) {
  return String(input || "")
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 80);
}

async function main() {
  const banks = await db.bloodBank.findMany({
    select: { id: true, organization: true, city: true, slug: true },
  });

  const used = new Set(banks.map((b) => b.slug).filter(Boolean));
  let updated = 0;

  for (const bank of banks) {
    if (bank.slug && bank.slug.trim()) continue;

    const root = slugify(`${bank.organization} ${bank.city}`) || `blood-bank-${bank.id.slice(-6)}`;
    let candidate = root;
    let n = 2;
    while (used.has(candidate)) {
      candidate = `${root}-${n}`;
      n += 1;
    }

    await db.bloodBank.update({
      where: { id: bank.id },
      data: { slug: candidate },
    });
    used.add(candidate);
    updated += 1;
    console.log(`${bank.organization} → /blood-bank/${candidate}`);
  }

  console.log(`\nDone. Updated ${updated} of ${banks.length} blood bank(s).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
