import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const url = new URL(req.url);
    const scope = url.searchParams.get("scope") || "open";

    const bloodRequestData = await db.bloodRequest.findMany({
      where:
        scope === "all"
          ? {}
          : {
              status: "PENDING",
              stage: "OPEN",
            },
      orderBy: { createdAt: "desc" },
      take: scope === "all" ? 200 : 100,
    });

    return NextResponse.json({ success: true, bloodRequestData, count: bloodRequestData.length }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, message: "Failed to load requests" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const { id, action } = await req.json();
    if (typeof id !== "string" || !/^[a-f0-9]{24}$/i.test(id) || (action !== "FULFILL" && action !== "CANCEL")) {
      return NextResponse.json({ success: false, message: "Choose a valid request and action." }, { status: 400 });
    }

    const existing = await db.bloodRequest.findFirst({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, message: "Request not found" }, { status: 404 });
    }

    if (existing.status !== "PENDING" || existing.stage !== "OPEN") {
      return NextResponse.json({ success: false, message: "Only open requests can be closed here. Claimed requests are managed by the assigned branch." }, { status: 409 });
    }

    const updated = await db.bloodRequest.update({
      where: { id, status: "PENDING", stage: "OPEN", updatedAt: existing.updatedAt },
      data: action === "FULFILL"
        ? { status: "APPROVED", stage: "FULFILLED", fulfilledAt: new Date() }
        : { status: "REJECTED", stage: "CANCELLED" },
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "P2025") {
      return NextResponse.json({ success: false, message: "The request changed. Refresh and try again." }, { status: 409 });
    }
    console.error(err);
    return NextResponse.json({ success: false, message: "Failed to update request" }, { status: 500 });
  }
}
