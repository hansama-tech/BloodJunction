import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";

export async function PUT(req: Request) {
  try {
    const { passResToken, password } = await req.json();
    const updatedData = await db.user.updateMany({
      where: { passResToken: passResToken },
      data: {
        password: password,
      },
    });
    return NextResponse.json({ success: true, data: updatedData });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, data: null }, { status: 400 });
  }
}
