import { db } from "../../db/connect";

/**
 * Bump app profile donation count + milestone badges (same rules as `/api/user/donation`).
 */
export async function incrementUserDonationCount(userId: string): Promise<number | null> {
  const currentUser = await db.user.findUnique({ where: { id: userId } });
  if (!currentUser) return null;

  const currentCount = currentUser.donationCount || 0;
  const newCount = currentCount + 1;

  await db.user.update({
    where: { id: userId },
    data: { donationCount: newCount },
  });

  let newBadge: string | null = null;
  if (newCount === 1) newBadge = "Bronze Donor";
  if (newCount === 5) newBadge = "Silver Donor";
  if (newCount === 10) newBadge = "Gold Donor";

  if (newBadge && !currentUser.badges.includes(newBadge)) {
    await db.user.update({
      where: { id: userId },
      data: { badges: { push: newBadge } },
    });
  }

  return newCount;
}
