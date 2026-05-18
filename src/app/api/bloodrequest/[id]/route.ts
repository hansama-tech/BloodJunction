import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";

const ALLOWED_USER_STATUSES = new Set(["APPROVED", "REJECTED"]);

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const { status } = await req.json();

    if (!id) {
      return NextResponse.json({ success: false, message: "ID is required" }, { status: 400 });
    }

    if (!status || !ALLOWED_USER_STATUSES.has(String(status))) {
      return NextResponse.json({ success: false, message: "Invalid status" }, { status: 400 });
    }

    const existing = await db.bloodRequest.findFirst({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, message: "Request not found" }, { status: 404 });
    }

    if (existing.userId !== user.id) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    const updatedRequest = await db.bloodRequest.update({
      where: { id },
      data: {
        status: status as "APPROVED" | "REJECTED",
        ...(status === "APPROVED" ? { stage: "FULFILLED", fulfilledAt: new Date() } : {}),
      },
    });

    return NextResponse.json({ success: true, updatedRequest });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to update request status" }, { status: 500 });
  }
}
