import { NextResponse } from "next/server";
import { db } from "../../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import { DEFAULT_WHOLE_BLOOD_REST_DAYS, enrichDonorRow } from "@/lib/donor-eligibility";

export async function GET(_req: Request, { params }: { params: { id: string; donorId: string } }) {
  try {
    const user = getAuthUserFromRequest(_req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id: bankId, donorId } = params;
    const access = await canOperateBloodBank(user.id, bankId);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const bank = await db.bloodBank.findFirst({
      where: { id: bankId },
      select: { state: true, district: true },
    });
    if (!bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });

    const donor = await db.bloodDonors.findFirst({
      where: { id: donorId as any },
      include: { User: { select: { userName: true, email: true } } },
    });
    if (!donor) return NextResponse.json({ success: false, message: "Donor not found" }, { status: 404 });

    const bState = (bank.state || "").trim();
    const dState = (donor.state || "").trim();
    /** Same-state check only — donor home district may differ from branch (walk-in location search). */
    if (dState !== bState) {
      return NextResponse.json(
        { success: false, message: "Donor record is outside this branch's state — open from the correct branch." },
        { status: 403 }
      );
    }

    const restDays =
      Number.isFinite(Number(process.env.DONOR_REST_DAYS)) && Number(process.env.DONOR_REST_DAYS) > 0
        ? Math.min(400, Math.floor(Number(process.env.DONOR_REST_DAYS)))
        : DEFAULT_WHOLE_BLOOD_REST_DAYS;

    const enriched = enrichDonorRow(donor, restDays);
    const registryUserName = enriched.User?.userName ?? null;
    const { User: _u, ...rest } = enriched as typeof enriched & { User?: { userName: string | null; email: string | null } };

    return NextResponse.json({
      success: true,
      data: {
        ...rest,
        registryUserName,
        registryEmail: enriched.User?.email ?? rest.email ?? null,
      },
      meta: { restDays },
    });
  } catch {
    return NextResponse.json({ success: false, message: "Failed to load donor" }, { status: 500 });
  }
}
