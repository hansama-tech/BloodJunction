import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";

export async function GET(req: Request) {
  try {
    const PendingBloodBank = await db.bloodBank.findMany({
      where: {
        status: "PENDING",
      },
    });
    const ApproveBloodBank = await db.bloodBank.findMany({
      where: {
        status: "APPROVED",
      },
    });
    const RejectedBloodBank = await db.bloodBank.findMany({
      where: {
        status: "REJECTED",
      },
    });
    return NextResponse.json({
      success: true, PendingBloodBank, ApproveBloodBank, RejectedBloodBank 
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: err });
  }
}

export async function PUT(req: Request) {
  try {
    const data = await req.json();

    if (!data.status || !data.id) {
      return NextResponse.json({ success: false, data: null }, { status: 400 });
    }

    const updatedData = await db.bloodBank.update({
      where: { id: data.id },
      data: {
        status: data.status,
      },
    });
    return NextResponse.json({ success: true, data: updatedData });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, data: null }, { status: 400 });
  }
}
