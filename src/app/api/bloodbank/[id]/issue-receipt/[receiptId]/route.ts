import { NextResponse } from "next/server";
import { db } from "../../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";

export async function GET(
  _req: Request,
  { params }: { params: { id: string; receiptId: string } }
) {
  try {
    const user = getAuthUserFromRequest(_req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id: bloodBankId, receiptId } = params;
    const access = await canOperateBloodBank(user.id, bloodBankId);
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const data = await db.bloodIssueReceipt.findFirst({
      where: { id: receiptId as any, bloodBankId: bloodBankId as any },
      include: {
        bloodBank: {
          select: {
            organization: true,
            address: true,
            city: true,
            district: true,
            state: true,
            pincode: true,
            mobileNo: true,
            altMobileNo: true,
          },
        },
        bloodRequest: {
          select: {
            patientName: true,
            DoctorName: true,
            hospitalAddress: true,
            bloodGroup: true,
            mobileNo: true,
          },
        },
        units: {
          orderBy: { bloodGroup: "asc" },
          select: {
            id: true,
            bloodGroup: true,
            barcode: true,
            collectedAt: true,
            donorName: true,
            issuedAt: true,
          },
        },
      },
    });

    if (!data) return NextResponse.json({ success: false, message: "Receipt not found" }, { status: 404 });

    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ success: false, message: "Failed to load receipt" }, { status: 500 });
  }
}
