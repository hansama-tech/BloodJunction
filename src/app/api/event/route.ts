import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";

export async function POST(req: Request) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();

    const eventData = await db.eventBlock.create({
      data: { ...data, userId: user.id, status: "PENDING" },
    });

    return NextResponse.json({ success: true, data: eventData });
  } catch (err) {
    return NextResponse.json({ success: false, message: "something wrong " });
  }
}
export async function GET(req: Request) {
  const url = new URL(req.url);
  const eventId = url.searchParams.get("eventId");
  try {
    if (eventId) {
      const eventData = await db.eventBlock.findFirst({
        where: {
          status: "APPROVED",
          id: eventId,
        },
      });
      return NextResponse.json({ success: true, data: eventData });
    } else {
      const eventData = await db.eventBlock.findMany({
        where: {
          status: "APPROVED",
        },
      });
      return NextResponse.json({ success: true, data: eventData });
    }
  } catch (err) {
    return NextResponse.json({ success: false, message: err });
  }
}
