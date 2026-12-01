import { NextResponse } from "next/server";
import { findActivePasswordReset } from "@/lib/password-reset";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const token = await findActivePasswordReset(body?.tokanId);
    if (token) return NextResponse.json({ success: true, status: "present" });
    return NextResponse.json({ success: false, status: "expired", message: "This password reset link has expired or was already used." });
  } catch {
    return NextResponse.json({ success: false, message: "Could not verify the reset link." }, { status: 500 });
  }
}
