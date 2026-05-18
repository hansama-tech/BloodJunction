import { NextResponse } from "next/server";
import { db } from "../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = params;
    const access = await canOperateBloodBank(user.id, id);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    const bank = await db.bloodBank.findFirst({ where: { id }, select: { district: true } });
    if (!bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });

    const now = new Date();
    const last30 = new Date(now);
    last30.setDate(now.getDate() - 30);

    const [unitsTotal, unitsAvailable, unitsExpiredSoon, openRequests, claimedRequests, fulfilledRequests, campsScheduled] =
      await Promise.all([
        db.bloodUnit.count({ where: { bloodBankId: id as any } }),
        db.bloodUnit.count({ where: { bloodBankId: id as any, status: "AVAILABLE" as any } }),
        db.bloodUnit.count({
          where: {
            bloodBankId: id as any,
            status: "AVAILABLE" as any,
            expiryDate: { lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) },
          },
        }),
        db.bloodRequest.count({ where: { stage: "OPEN" as any, district: bank.district } }),
        db.bloodRequest.count({ where: { assignedBloodBankId: id as any, stage: "CLAIMED" as any } }),
        db.bloodRequest.count({ where: { assignedBloodBankId: id as any, stage: "FULFILLED" as any, fulfilledAt: { gte: last30 } } }),
        db.bloodBankCamp.count({ where: { bloodBankId: id as any, status: "SCHEDULED" as any, startAt: { gte: now } } }),
      ]);

    return NextResponse.json({
      success: true,
      data: {
        unitsTotal,
        unitsAvailable,
        unitsExpiredSoon,
        requestsOpenNearby: openRequests,
        requestsClaimed: claimedRequests,
        requestsFulfilledLast30Days: fulfilledRequests,
        upcomingCamps: campsScheduled,
      },
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to fetch report" }, { status: 500 });
  }
}

