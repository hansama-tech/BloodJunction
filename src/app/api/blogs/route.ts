import { createAuditedSubmission } from "@/lib/admin-activity-server";
import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { getNewSubmissionStatus } from "@/lib/submission-approval-server";
import { readContentSubmissionFields } from "@/lib/content-submission-fields";

export async function POST(req: Request) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const data = await req.json().catch(() => null) ?? {};
    const fields = readContentSubmissionFields(data);
    if (!fields) return NextResponse.json({ success: false, message: "Complete all required fields" }, { status: 400 });

    const status = await getNewSubmissionStatus("blogs");
    const blogData = await createAuditedSubmission("blogs", status, fields.title, (tx) => tx.blogBlock.create({
      data: { ...fields, userId: user.id, status },
    }));
    return NextResponse.json({ success: true, data: blogData });
  } catch {
    return NextResponse.json({ success: false, message: "Could not submit" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const id = new URL(req.url).searchParams.get("blogId");
    if (id && !/^[a-f0-9]{24}$/i.test(id)) return NextResponse.json({ success: false, message: "Page not found." }, { status: 404 });
    const select = { id: true, title: true, author: true, createdAt: true, description: true, image: true } as const;
    if (id) {
      const data = await db.blogBlock.findFirst({ where: { id, status: "APPROVED" }, select });
      if (!data) return NextResponse.json({ success: false, message: "Page not found." }, { status: 404 });
      return NextResponse.json({ success: true, data });
    }
    const data = await db.blogBlock.findMany({
      where: { status: "APPROVED" }, orderBy: { createdAt: "desc" }, select, take: 100,
    });
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ success: false, message: "Could not load published content." }, { status: 500 });
  }
}
