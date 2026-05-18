import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import bcrypt from "bcryptjs";
import { generateToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    const user = await db.user.findFirst({ where: { email } });

    if (!user) {
      return NextResponse.json({ message: "Invalid credentials" });
    }

    // Compare the provided password with the hashed password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return NextResponse.json({ message: "Invalid password" });
    }

    const token = generateToken({ id: user.id, email: user.email });

    return NextResponse.json({
      message: "Login successful",
      success: true,
      data: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        token,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: "Method Not Allowed", data: err });
  }
}
