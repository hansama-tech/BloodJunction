import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";

export async function PATCH(req: Request) {
  try {
    const { userId, isAvailable } = await req.json();

    if (!userId || typeof isAvailable !== "boolean") {
      return NextResponse.json(
        { success: false, message: "userId and isAvailable are required" },
        { status: 400 }
      );
    }

    // A user can have multiple donor records today; update all for simplicity.
    // If you want 1:1 donor profile per user, enforce it at creation time.
    const result = await db.bloodDonors.updateMany({
      where: { userId },
      data: { isAvailable, availabilityUpdatedAt: new Date() },
    });

    return NextResponse.json({ success: true, updatedCount: result.count });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: "Something went wrong" },
      { status: 500 }
    );
  }
}

