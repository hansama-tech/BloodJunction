import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const data = await req.json();

    const updated = await db.bloodBank.update({
      where: { id },
      data: {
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
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to update blood bank." }, { status: 500 });
  }
}
