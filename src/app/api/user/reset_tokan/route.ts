import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const passResToken = data.tokanId;

    const checkPassResTokan = await db.user.findFirst({
      where: { passResToken },
    });
    if (!checkPassResTokan) {
      return NextResponse.json({
        success: false,
        status: "expired",
        message: "Your password reset token has expired.",
      });
    }
    return NextResponse.json({ success: true, status: "present" });
  } catch (err) {
    return NextResponse.json({ success: false, data: err });
  }
}

export async function PUT(req: Request) {
  try {
    const data = await req.json();
    const updatedData = await db.user.update({
      where: { email: data.email },
      data: {
        passResToken: data.passResToken,
      },
    });
    return NextResponse.json({ success: true, data: updatedData });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, data: null }, { status: 400 });
  }
}
