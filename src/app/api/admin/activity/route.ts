import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { db } from "../../../../../db/connect";
import { requireAdmin } from "@/lib/admin-auth";
import { activityActions, activityPageSize, activitySources } from "@/lib/admin-activity";
import { submissionApprovalCategories } from "@/lib/submission-approval";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const params = new URL(req.url).searchParams;
  const query = (params.get("q") ?? "").trim();
  const category = params.get("category") ?? "";
  const action = params.get("action") ?? "";
  const source = params.get("source") ?? "";
  const page = Number(params.get("page") ?? 1);
  const headers = { "Cache-Control": "private, no-store" };
  if (query.length > 120 || !Number.isSafeInteger(page) || page < 1 || page > 10000 ||
      (category && !submissionApprovalCategories.some(({ key }) => key === category)) ||
      (action && !Object.hasOwn(activityActions, action)) ||
      (source && !Object.hasOwn(activitySources, source))) {
    return NextResponse.json({ success: false, message: "Invalid activity filters." }, { status: 400, headers });
  }

  const where: Prisma.AdminActivityWhereInput = {
    ...(category && { category }),
    ...(action && { action }),
    ...(source && { source }),
    ...(query && {
      OR: [
        { actor: { contains: query, mode: "insensitive" } },
        { targetLabel: { contains: query, mode: "insensitive" } },
        { targetId: { equals: query } },
      ],
    }),
  };
  try {
    const entries = await db.adminActivity.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * activityPageSize,
      take: activityPageSize + 1,
    });
    return NextResponse.json({
      success: true,
      data: entries.slice(0, activityPageSize),
      hasNext: entries.length > activityPageSize,
    }, { headers });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: "Could not load the activity log." }, { status: 500, headers });
  }
}
