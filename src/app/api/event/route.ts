import { createAuditedSubmission } from "@/lib/admin-activity-server";
import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { getNewSubmissionStatus } from "@/lib/submission-approval-server";
import { readContentSubmissionFields } from "@/lib/content-submission-fields";
import { isCalendarDate } from "@/lib/public-directory";

export async function POST(req: Request) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const data = await req.json().catch(() => null) ?? {};
    const fields = readContentSubmissionFields(data);
    const address = typeof data.address === "string" ? data.address.trim() : "";
    const date = typeof data.date === "string" ? data.date.trim() : "";
    if (!fields || !address || !isCalendarDate(date)) {
      return NextResponse.json({ success: false, message: "Complete all required fields" }, { status: 400 });
    }

    const status = await getNewSubmissionStatus("events");
    const eventData = await createAuditedSubmission("events", status, fields.title, (tx) => tx.eventBlock.create({
      data: {
        ...fields, userId: user.id, status, address, date,
        time: typeof data.time === "string" ? data.time.trim() || null : null,
        mobileNo: typeof data.mobileNo === "string" ? data.mobileNo.trim() || null : null,
        fullAddress: typeof data.fullAddress === "string" ? data.fullAddress.trim() || null : null,
        latitude: typeof data.latitude === "number" && Math.abs(data.latitude) <= 90 ? data.latitude : null,
        longitude: typeof data.longitude === "number" && Math.abs(data.longitude) <= 180 ? data.longitude : null,
      },
    }));
    return NextResponse.json({ success: true, data: eventData });
  } catch {
    return NextResponse.json({ success: false, message: "Could not submit" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const id = new URL(req.url).searchParams.get("eventId");
    if (id && !/^[a-f0-9]{24}$/i.test(id)) return NextResponse.json({ success: false, message: "Page not found." }, { status: 404 });
    const select = { id: true, title: true, author: true, createdAt: true, description: true, image: true, date: true, time: true, address: true, mobileNo: true } as const;
    if (id) {
      const data = await db.eventBlock.findFirst({ where: { id, status: "APPROVED" }, select });
      if (!data) return NextResponse.json({ success: false, message: "Page not found." }, { status: 404 });
      return NextResponse.json({ success: true, data });
    }
    const data = await db.eventBlock.findMany({
      where: { status: "APPROVED" }, orderBy: { createdAt: "desc" }, select, take: 100,
    });
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ success: false, message: "Could not load published content." }, { status: 500 });
  }
}
