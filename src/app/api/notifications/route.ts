import { db } from "../../../../db/connect";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    // Fetch global notifications or user-specific notifications
    const notifications = await db.notification.findMany({
      where: {
        OR: [
          { userId: null }, // global notifications
          { userId: userId || undefined }
        ]
      },
      orderBy: { createdAt: "desc" },
      take: 20 // limit to last 20 notifications
    });

    return NextResponse.json({ notifications }, { status: 200 });
  } catch (error) {
    console.error("Failed to fetch notifications:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
