import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const access = await canOperateBloodBank(user.id, id);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const data = await req.json();

    const patch: Record<string, unknown> = {
      organization: data.organization,
      address: data.address,
      city: data.city,
      district: data.district,
      state: data.state,
      pincode: data.pincode,
      fullAddress: data.fullAddress ?? undefined,
      latitude: data.latitude ?? undefined,
      longitude: data.longitude ?? undefined,
      mobileNo: data.mobileNo,
      altMobileNo: data.altMobileNo,
      email: data.email,
      website: data.website,
      serviceTime: data.serviceTime,
    };

    if (data.organizationId !== undefined) {
      const branch = await db.bloodBank.findFirst({
        where: { id },
        select: { userId: true },
      });
      if (!branch || branch.userId !== user.id) {
        return NextResponse.json({ success: false, message: "Only the branch owner can link an organization" }, { status: 403 });
      }
      if (data.organizationId === null || data.organizationId === "") {
        patch.organizationId = null;
      } else {
        const org = await db.bloodBankOrganization.findFirst({
          where: { id: data.organizationId },
          select: { ownerUserId: true },
        });
        if (!org || org.ownerUserId !== user.id) {
          return NextResponse.json({ success: false, message: "Invalid organization" }, { status: 403 });
        }
        patch.organizationId = data.organizationId;
      }
    }

    const updated = await db.bloodBank.update({
      where: { id },
      data: patch as any,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to update blood bank." }, { status: 500 });
  }
}
