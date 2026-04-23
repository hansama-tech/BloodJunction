import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";

export async function POST(req: Request) {
  try {
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ success: false, message: "User ID is required" });
    }

    const updatedUser = await db.user.update({
      where: { id: userId },
      data: {
        donationCount: {
          increment: 1
        }
      }
    });

    // Simple badge logic based on new count
    const newCount = updatedUser.donationCount;
    let newBadge = null;
    if (newCount === 1) newBadge = "Bronze Donor";
    if (newCount === 5) newBadge = "Silver Donor";
    if (newCount === 10) newBadge = "Gold Donor";

    if (newBadge && !updatedUser.badges.includes(newBadge)) {
      await db.user.update({
        where: { id: userId },
        data: {
          badges: {
            push: newBadge
          }
        }
      });
    }

    return NextResponse.json({ 
      success: true, 
      donationCount: newCount,
      message: "Donation logged successfully! Keep saving lives." 
    });
  } catch (err) {
    console.error("Donation Logging Error:", err);
    return NextResponse.json({ success: false, message: "Failed to log donation" });
  }
}
