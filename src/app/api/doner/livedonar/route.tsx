import { db } from "../../../../../db/connect";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const donarId = url.searchParams.get("donarId");
  const bloodGroup = url.searchParams.get("bloodGroup");
  const onlyAvailable = url.searchParams.get("available");

  try {
    if (donarId) {
      const bloodDoner = await db.bloodDonors.findFirst({
        where: { id: donarId },
      });
      return NextResponse.json({ success: true, data: bloodDoner });
    } else if (bloodGroup) {
      const bloodDoner = await db.bloodDonors.findMany({
        where: {
          bloodGroup: bloodGroup,
          ...(onlyAvailable === "true" ? { isAvailable: true } : {}),
        },
      });
      return NextResponse.json({ success: true, data: bloodDoner });
    } else {
      const bloodDoner = await db.bloodDonors.findMany();
      return NextResponse.json({ success: true, data: bloodDoner });
    }
  } catch (err) {
    return NextResponse.json({
      success: false,
      message: "something Wrong",
      err: donarId,
    });
  }
}
