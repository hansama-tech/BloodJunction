import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const email = data.email;
    const checkEmail = await db.user.findFirst({ where: { email } });

    if (checkEmail) {
      return NextResponse.json({
        status: "error",
        message: "User already registered",
      });
    }

    // Hash the password before saving
    if (data.password) {
      const salt = await bcrypt.genSalt(10);
      data.password = await bcrypt.hash(data.password, salt);
    }

    const RegisterData = await db.user.create({
      data,
    });
    return NextResponse.json({ success: true, data: RegisterData });
  } catch (err) {
    return NextResponse.json({ success: false, data: err });
  }
}

// export async function DELETE(req: Request) {
//   const deletUser = await db.user.deleteMany({});
//   return NextResponse.json({
//     success: true,
//     data: "delete complete",
//     deletUser,
//   });
// }

export async function GET(req: Request) {
  try {

    const url = new URL(req.url);
    const id: any = url.searchParams.get("id");

    const userData = await db.user.findFirst({
      where: { id: id },
      include: {
        newses: true,
        blogs: true,
        events: true,
        donors: true,
        requests: true,
        _count: true,
        bloodBanks: true,
      },
    });
    return NextResponse.json({ success: true, userData });
  } catch (err) {
    return NextResponse.json({ success: false, message: err });
  }
}

export async function PUT(req: Request) {
  try {
    const data = await req.json();

    if (!data || !data.id) {
      return NextResponse.json({ success: false, data: null }, { status: 400 });
    }

    const updatedData = await db.user.update({
      where: { id: data.id },
      data: {
        fullName: data.fullName,
        userName: data.userName,
        bloodType: data.bloodType,
      },
    });
    return NextResponse.json({ success: true, data: updatedData });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, data: null }, { status: 400 });
  }
}
