import { db } from "../../../../../db/connect";
import { NextResponse } from "next/server";
import { publicDonorSelect } from "@/lib/public-blood-records";
import { normalizeBloodGroup, PUBLIC_SEARCH_LIMIT } from "@/lib/public-directory";

export async function GET(req: Request) {
  const query = new URL(req.url).searchParams;
  const id = query.get("donarId");
  const rawGroup = query.get("bloodGroup");
  const bloodGroup = normalizeBloodGroup(rawGroup);
  try {
    if (id) {
      if (!/^[a-f0-9]{24}$/i.test(id)) {
        return NextResponse.json({ success: false, message: "Donor not found." }, { status: 404 });
      }
      const donor = await db.bloodDonors.findFirst({ where: { id, isAvailable: true }, select: publicDonorSelect });
      if (!donor) return NextResponse.json({ success: false, message: "Donor is no longer listed." }, { status: 404 });
      return NextResponse.json({ success: true, data: donor });
    }
    if (rawGroup && !bloodGroup) {
      return NextResponse.json({ success: false, message: "Choose a valid blood group." }, { status: 400 });
    }
    const data = await db.bloodDonors.findMany({
      where: { isAvailable: true, ...(bloodGroup && { bloodGroup }) },
      select: publicDonorSelect,
      orderBy: { createdAt: "desc" },
      take: bloodGroup ? PUBLIC_SEARCH_LIMIT : 12,
    });
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ success: false, message: "Could not load donors." }, { status: 500 });
  }
}
