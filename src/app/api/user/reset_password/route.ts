import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
export async function POST(req: Request) {
  try {
    const data = await req.json();
    const email = data.email;
    const checkEmail = await db.user.findFirst({ where: { email } });

    if (!checkEmail) {
      return NextResponse.json({
        success: false,
        status: "error",
        message: "No users found",
      });
    }
    return NextResponse.json({ success: true});
  } catch (err) {
    return NextResponse.json({ success: false, data: err });
  }
}
