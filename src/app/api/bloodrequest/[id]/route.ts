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

    if (!/^[a-f0-9]{24}$/i.test(id)) {
      return NextResponse.json({ success: false, message: "Invalid request ID" }, { status: 400 });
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

    if (existing.status === status) {
      return NextResponse.json({ success: true, updatedRequest: existing });
    }
    if (existing.status !== "PENDING" || (existing.stage ?? "OPEN") !== "OPEN") {
      return NextResponse.json({ success: false, message: "Only an open request can be closed here. The assigned blood bank manages requests it has claimed." }, { status: 409 });
    }
    const updatedRequest = await db.bloodRequest.update({
      where: { id, userId: user.id, status: "PENDING", updatedAt: existing.updatedAt },
      data: {
        status: status as "APPROVED" | "REJECTED",
        ...(status === "APPROVED" ? { stage: "FULFILLED", fulfilledAt: new Date() } : { stage: "CANCELLED" }),
      },
    });

    return NextResponse.json({ success: true, updatedRequest });
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "P2025") {
      return NextResponse.json({ success: false, message: "The request changed. Reload it before trying again." }, { status: 409 });
    }
    return NextResponse.json({ success: false, message: "Failed to update request status" }, { status: 500 });
  }
}
