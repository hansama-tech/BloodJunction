import { db } from "../../../../../db/connect";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { notificationId } = await req.json();

    if (!notificationId) {
      return NextResponse.json({ message: "Notification ID is required" }, { status: 400 });
    }

    const updatedNotification = await db.notification.update({
      where: { id: notificationId },
      data: { isRead: true }
    });

    return NextResponse.json({ message: "Marked as read", notification: updatedNotification }, { status: 200 });
  } catch (error) {
    console.error("Failed to mark notification as read:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
