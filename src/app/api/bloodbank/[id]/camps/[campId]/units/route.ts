import { NextResponse } from "next/server";
import { db } from "../../../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";

/** List blood units collected during a specific camp (branch + camp must match). */
export async function GET(_req: Request, { params }: { params: { id: string; campId: string } }) {
  try {
    const user = getAuthUserFromRequest(_req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id: bankId, campId } = params;
    const access = await canOperateBloodBank(user.id, bankId);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const camp = await db.bloodBankCamp.findFirst({
      where: { id: campId as any, bloodBankId: bankId as any },
      select: { id: true, title: true, startAt: true, status: true, endAt: true },
    });
    if (!camp) return NextResponse.json({ success: false, message: "Camp not found" }, { status: 404 });

    const units = await db.bloodUnit.findMany({
      where: { bloodBankId: bankId as any, bloodBankCampId: campId as any },
      orderBy: { collectedAt: "desc" },
      take: 500,
      include: { updatedByUser: { select: { fullName: true } } },
    });

    const byGroup = units.reduce<Record<string, number>>((acc, u) => {
      const g = String(u.bloodGroup);
      acc[g] = (acc[g] ?? 0) + 1;
      return acc;
    }, {});

    return NextResponse.json({
      success: true,
      data: units,
      meta: { camp, summary: { total: units.length, byBloodGroup: byGroup } },
    });
  } catch {
    return NextResponse.json({ success: false, message: "Failed to list camp units" }, { status: 500 });
  }
}
