import { db } from "../../../../../db/connect";
import { NextResponse } from "next/server";
import { publicDonorSelect } from "@/lib/public-blood-records";
import { normalizeBloodGroup, PUBLIC_SEARCH_LIMIT } from "@/lib/public-directory";

export async function GET(req: Request) {
  const bloodGroup = normalizeBloodGroup(new URL(req.url).searchParams.get("bloodGroup"));
  if (!bloodGroup) return NextResponse.json({ success: false, message: "Choose a valid blood group." }, { status: 400 });
  try {
    const data = await db.bloodDonors.findMany({
      where: { bloodGroup, isAvailable: true },
      select: publicDonorSelect,
      orderBy: { createdAt: "desc" },
      take: PUBLIC_SEARCH_LIMIT,
    });
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ success: false, message: "Could not load donors." }, { status: 500 });
  }
}
