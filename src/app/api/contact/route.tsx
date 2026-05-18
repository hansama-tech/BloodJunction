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

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ success: false, message: "All fields are required" }, { status: 400 });
    }

    const contactData = await db.contact.create({
      data: { name, email, subject, message },
    });

    return NextResponse.json({ success: true, data: contactData });
  } catch (err) {
    return NextResponse.json({ success: false, message: "something wrong" });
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
