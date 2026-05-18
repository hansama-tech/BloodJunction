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

    return NextResponse.json({ success: true, bloodRequestData, count: bloodRequestData.length });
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
    if (!id || !action) {
      return NextResponse.json({ success: false, message: "id and action are required" }, { status: 400 });
    }

    const existing = await db.bloodRequest.findFirst({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, message: "Request not found" }, { status: 404 });
    }

    if (action === "FULFILL") {
      const updated = await db.bloodRequest.update({
        where: { id },
        data: {
          status: "APPROVED",
          stage: "FULFILLED",
          fulfilledAt: new Date(),
        },
      });
      return NextResponse.json({ success: true, data: updated });
    }

    if (action === "CANCEL") {
      const updated = await db.bloodRequest.update({
        where: { id },
        data: {
          status: "REJECTED",
          stage: "CANCELLED",
        },
      });
      return NextResponse.json({ success: true, data: updated });
    }

    return NextResponse.json({ success: false, message: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, message: "Failed to update request" }, { status: 500 });
  }
}
