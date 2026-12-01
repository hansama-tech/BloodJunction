import { db } from "../../../../../db/connect";
import { NextResponse } from "next/server";
import { getAuthUserFromRequest } from "@/lib/server-auth";

export async function POST(req: Request) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { notificationId } = await req.json();

    if (typeof notificationId !== "string" || !/^[a-f0-9]{24}$/i.test(notificationId)) {
      return NextResponse.json({ message: "A valid notification ID is required" }, { status: 400 });
    }

    const updated = await db.notification.updateMany({
      where: { id: notificationId, userId: user.id },
      data: { isRead: true }
    });

    if (!updated.count) return NextResponse.json({ message: "Notification not found" }, { status: 404 });
    return NextResponse.json({ message: "Marked as read" });
  } catch (error) {
    console.error("Failed to mark notification as read:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
