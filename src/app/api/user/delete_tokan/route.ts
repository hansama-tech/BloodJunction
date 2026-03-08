import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";

export async function PUT(req: Request) {
  try {
    const data = await req.json();
    const updatedData = await db.user.updateMany({
      where: { passResToken: data.passResToken },
      data: {
        passResToken: data.emptyTokan,
      },
    });
    return NextResponse.json({ success: true, data: updatedData });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, data: null }, { status: 400 });
  }
}
