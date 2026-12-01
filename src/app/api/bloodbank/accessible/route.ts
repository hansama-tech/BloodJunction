import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";

/** Blood banks the user can operate: owned branches + branches under staffed organizations (deduped). */
export async function GET(req: Request) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const owned = await db.bloodBank.findMany({
      where: { userId: user.id, status: "APPROVED" },
      orderBy: { createdAt: "desc" },
    });

    const memberships = await db.bloodBankStaff.findMany({
      where: { userId: user.id as any },
      select: { organizationId: true, role: true },
    });
    const orgIds = memberships.map((m) => m.organizationId);

    const staffedBanks =
      orgIds.length === 0
        ? []
        : await db.bloodBank.findMany({
            where: { organizationId: { in: orgIds }, status: "APPROVED" },
            orderBy: { createdAt: "desc" },
          });

    const seen = new Set<string>();
    const merged: typeof owned = [];
    for (const b of owned) {
      if (!seen.has(b.id)) {
        seen.add(b.id);
        merged.push(b);
      }
    }
    for (const b of staffedBanks) {
      if (!seen.has(b.id)) {
        seen.add(b.id);
        merged.push(b);
      }
    }

    return NextResponse.json({ success: true, data: merged }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ success: false, message: "Failed to list banks" }, { status: 500 });
  }
}
