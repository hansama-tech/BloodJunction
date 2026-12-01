import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";

const campSelect = {
  id: true,
  title: true,
  description: true,
  address: true,
  city: true,
  district: true,
  state: true,
  pincode: true,
  startAt: true,
  endAt: true,
  contactName: true,
  contactPhone: true,
  bannerVariant: true,
  bannerImageUrl: true,
  bloodBank: {
    select: {
      organization: true,
      city: true,
      district: true,
      state: true,
      mobileNo: true,
    },
  },
} as const;

/** Public read-only listing of scheduled, upcoming camps (no auth). */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    const now = new Date();
    const visible = {
      status: "SCHEDULED" as const,
      bloodBank: { status: "APPROVED" as const },
      OR: [{ startAt: { gte: now } }, { endAt: { gte: now } }],
    };

    if (id) {
      if (!/^[a-f0-9]{24}$/i.test(id)) return NextResponse.json({ success: false, message: "Camp not found" }, { status: 404 });
      const camp = await db.bloodBankCamp.findFirst({
        where: {
          id,
          ...visible,
        },
        select: campSelect,
      });
      if (!camp) {
        return NextResponse.json({ success: false, message: "Camp not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: camp });
    }

    const camps = await db.bloodBankCamp.findMany({
      where: visible,
      orderBy: { startAt: "asc" },
      take: 100,
      select: campSelect,
    });

    return NextResponse.json({ success: true, data: camps });
  } catch {
    return NextResponse.json({ success: false, message: "Failed to list camps" }, { status: 500 });
  }
}
