import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";

export async function POST(req: Request) {
  try {
    const data = await req.json();

    const eventData = await db.eventBlock.create({ data });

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
