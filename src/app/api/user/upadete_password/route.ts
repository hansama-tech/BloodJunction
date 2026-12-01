import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "../../../../../db/connect";
import { findActivePasswordReset } from "@/lib/password-reset";

function invalidLink() {
  return NextResponse.json({ success: false, message: "This password reset link has expired or was already used." }, { status: 400 });
}

export async function PUT(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const password = body?.password;
    if (typeof password !== "string" || password.trim().length < 8 || Buffer.byteLength(password, "utf8") > 72) {
      return NextResponse.json({ success: false, message: "Use at least eight characters and at most 72 UTF-8 bytes." }, { status: 400 });
    }
    const reset = await findActivePasswordReset(body?.passResToken);
    if (!reset) return invalidLink();
    const hash = await bcrypt.hash(password, 10);
    if (reset.expiresAt <= Date.now()) return invalidLink();

    const updated = await db.user.updateMany({
      where: { id: reset.id, passResToken: reset.storedToken },
      data: { password: hash, passResToken: null },
    });
    if (!updated.count) return invalidLink();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, message: "Could not reset your password." }, { status: 500 });
  }
}
