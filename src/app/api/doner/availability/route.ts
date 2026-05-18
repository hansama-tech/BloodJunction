import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";

export async function PATCH(req: Request) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { userId, isAvailable } = await req.json();

    if (!userId || typeof isAvailable !== "boolean") {
      return NextResponse.json(
        { success: false, message: "userId and isAvailable are required" },
        { status: 400 }
      );
    }

    if (String(userId) !== user.id) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    const result = await db.bloodDonors.updateMany({
      where: { userId: user.id },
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
