import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import bcrypt from "bcryptjs";

export async function PUT(req: Request) {
  try {
    const { passResToken, password } = await req.json();
    
    // Hash the new password before saving
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const updatedData = await db.user.updateMany({
      where: { passResToken: passResToken },
      data: {
        password: hashedPassword,
        passResToken: null, // Clear the reset token after successful reset
      },
    });
    return NextResponse.json({ success: true, data: updatedData });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, data: null }, { status: 400 });
  }
}
