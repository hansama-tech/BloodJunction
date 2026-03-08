import { db } from "../../../../../db/connect";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const bloodGroup = url.searchParams.get("bloodGroup") as string
  try {
    const bloodDoner = await db.bloodDonors.findMany({
      where: { bloodGroup: bloodGroup },
    });
    return NextResponse.json({ success: true, data: bloodDoner });
  } catch (err) {
    return NextResponse.json({
      success: false,
      message: "something Wrong",
    });
  }
}
