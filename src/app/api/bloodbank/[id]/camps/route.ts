import { NextResponse } from "next/server";
import { db } from "../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank, normalizeCampAssignableUserIds } from "@/lib/bloodbank-access";
import { normalizeCampBannerVariant, sanitizeBannerImageUrl } from "@/lib/camp-banner";
import { notifyCampAssigneesNewCamp } from "@/lib/camp-assignee-notify";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = params;
    const access = await canOperateBloodBank(user.id, id);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const url = new URL(req.url);
    const status = url.searchParams.get("status");

    const [bank, campsRaw] = await Promise.all([
      db.bloodBank.findFirst({
        where: { id },
        select: { organization: true, city: true, district: true, state: true },
      }),
      db.bloodBankCamp.findMany({
        where: {
          bloodBankId: id as any,
          ...(status ? { status: status as any } : {}),
        },
        orderBy: { startAt: "desc" },
        take: 200,
      }),
    ]);

    const allAssigneeIds = Array.from(
      new Set(campsRaw.flatMap((c) => (c as { assignedStaffUserIds?: string[] }).assignedStaffUserIds ?? []))
    );
    const assigneeUsers =
      allAssigneeIds.length > 0
        ? await db.user.findMany({
            where: { id: { in: allAssigneeIds as any } },
            select: { id: true, fullName: true, email: true },
          })
        : [];
    const assigneeById = Object.fromEntries(assigneeUsers.map((u) => [u.id, u]));

    const campIds = campsRaw.map((c) => c.id);
    const collectedRows =
      campIds.length > 0
        ? await db.bloodUnit.findMany({
            where: {
              bloodBankId: id as any,
              bloodBankCampId: { in: campIds as any },
            },
            select: { bloodBankCampId: true },
          })
        : [];
    const unitsCollectedCount: Record<string, number> = {};
    for (const row of collectedRows) {
      const cid = row.bloodBankCampId ? String(row.bloodBankCampId) : "";
      if (!cid) continue;
      unitsCollectedCount[cid] = (unitsCollectedCount[cid] ?? 0) + 1;
    }

    const camps = campsRaw.map((c) => {
      const ids = ((c as { assignedStaffUserIds?: string[] }).assignedStaffUserIds ?? []) as string[];
      const assignedStaff = ids.map((uid) => assigneeById[uid]).filter(Boolean);
      return {
        ...c,
        assignedStaff,
        unitsCollectedCount: unitsCollectedCount[String(c.id)] ?? 0,
      };
    });

    return NextResponse.json({
      success: true,
      data: camps,
      branch:
        bank != null
          ? {
              organization: bank.organization,
              city: bank.city,
              district: bank.district,
              state: bank.state,
            }
          : null,
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to fetch camps" }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = params;
    const access = await canOperateBloodBank(user.id, id);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    const bank = await db.bloodBank.findFirst({
      where: { id },
      select: { state: true, district: true, city: true, pincode: true, address: true, latitude: true, longitude: true, organization: true, mobileNo: true },
    });
    if (!bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });

    const body = await req.json();
    if (!body?.title || !body?.startAt) {
      return NextResponse.json({ success: false, message: "title and startAt are required" }, { status: 400 });
    }

    let assigneeIds: string[] | undefined;
    if (body.assignedStaffUserIds !== undefined) {
      const san = await normalizeCampAssignableUserIds(id, body.assignedStaffUserIds);
      if (!san.ok) return NextResponse.json({ success: false, message: san.message }, { status: 400 });
      assigneeIds = san.ids;
    }

    const created = await db.bloodBankCamp.create({
      data: {
        bloodBankId: id as any,
        title: body.title,
        description: body.description ?? null,
        address: body.address ?? bank.address,
        city: body.city ?? bank.city,
        district: body.district ?? bank.district,
        state: body.state ?? bank.state,
        pincode: body.pincode ?? bank.pincode ?? null,
        latitude: body.latitude ?? bank.latitude ?? null,
        longitude: body.longitude ?? bank.longitude ?? null,
        startAt: new Date(body.startAt),
        endAt: body.endAt ? new Date(body.endAt) : null,
        contactName: body.contactName ?? bank.organization ?? null,
        contactPhone: body.contactPhone ?? bank.mobileNo ?? null,
        status: body.status ?? "SCHEDULED",
        bannerVariant: normalizeCampBannerVariant(body.bannerVariant ?? "A"),
        bannerImageUrl: sanitizeBannerImageUrl(body.bannerImageUrl) ?? null,
        ...(assigneeIds !== undefined ? { assignedStaffUserIds: assigneeIds } : {}),
      },
    });

    const recipients = ((created as { assignedStaffUserIds?: string[] }).assignedStaffUserIds ?? []) as string[];
    notifyCampAssigneesNewCamp(created as any, recipients).catch((e) => console.error("notifyCampAssigneesNewCamp:", e));

    return NextResponse.json({ success: true, data: created });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to create camp" }, { status: 500 });
  }
}

