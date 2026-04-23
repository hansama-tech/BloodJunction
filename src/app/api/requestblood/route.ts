import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const donerData = await db.bloodRequest.create({
      data: { ...data, status: "PENDING" }
    });

    // Simple Matching Alert Logic: Find donors with same blood group in same city
    const matchingDonors = await db.bloodDonors.findMany({
      where: {
        bloodGroup: data.bloodGroup,
        city: data.city,
      },
      select: { email: true, fullName: true }
    });

    // In a real app, you'd trigger Email/SMS here
    console.log(`Matching Alert: Notifying ${matchingDonors.length} donors for ${data.bloodGroup} in ${data.city}`);

    return NextResponse.json({
      success: true,
      donerData,
      matchCount: matchingDonors.length
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Something Went Wrong!" });
  }
}

export async function GET(req: Request) {
  try {
    const bloodRequestData = await db.bloodRequest.findMany({
      where: { status: "PENDING" }
    })
    return NextResponse.json({ success: true, bloodRequestData })
  } catch (err) {
    return NextResponse.json({ success: false, message: err })
  }
}