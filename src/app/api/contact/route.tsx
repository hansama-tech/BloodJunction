import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";
import { requireAdmin } from "@/lib/admin-auth";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const name = String(data.name ?? "").trim();
    const email = String(data.email ?? "").trim();
    const subject = String(data.subject ?? "").trim();
    const message = String(data.message ?? "").trim();

    if (!name || name.length > 120 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !subject || subject.length > 160 || !message || message.length > 3000) {
      return NextResponse.json({ success: false, message: "Check the email address and complete all fields within the stated limits." }, { status: 400 });
    }

    const contactData = await db.contact.create({
      data: { name, email, subject, message },
    });

    return NextResponse.json({ success: true, id: contactData.id });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Could not send your message." }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const contactData = await db.contact.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ success: true, contactData });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to load messages" }, { status: 500 });
  }
}
