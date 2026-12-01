import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { createPasswordReset, PASSWORD_RESET_TTL_MINUTES } from "@/lib/password-reset";
import { sendPasswordResetEmail } from "@/lib/email";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ success: false, message: "Enter a valid email address." }, { status: 400 });
  }

  try {
    const domain = process.env.DOMAIN_NAME?.trim();
    if (!domain || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return NextResponse.json({ success: false, message: "Password reset email is temporarily unavailable." }, { status: 503 });
    }
    const origin = new URL(domain.includes("://") ? domain : `http://${domain}`).origin;
    const user = await db.user.findUnique({ where: { email }, select: { id: true, email: true } });
    if (user) {
      const { token, storedToken } = createPasswordReset();
      await db.user.update({ where: { id: user.id }, data: { passResToken: storedToken } });
      const sent = await sendPasswordResetEmail(user.email, `${origin}/login/resetPassword/${token}`, PASSWORD_RESET_TTL_MINUTES);
      if (!sent) {
        await db.user.updateMany({ where: { id: user.id, passResToken: storedToken }, data: { passResToken: null } });
      }
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, message: "Could not start password reset." }, { status: 500 });
  }
}
