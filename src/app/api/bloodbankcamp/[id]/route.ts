import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank, normalizeCampAssignableUserIds } from "@/lib/bloodbank-access";
import { normalizeCampBannerVariant, sanitizeBannerImageUrl } from "@/lib/camp-banner";
import { notifyCampAssigneesAfterUpdate } from "@/lib/camp-assignee-notify";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = params;
    const existing = await db.bloodBankCamp.findFirst({ where: { id } });
    if (!existing) return NextResponse.json({ success: false, message: "Camp not found" }, { status: 404 });

    const access = await canOperateBloodBank(user.id, existing.bloodBankId as string);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const body = await req.json();

    const descriptionPatch = Object.prototype.hasOwnProperty.call(body, "description")
      ? body.description == null || body.description === ""
        ? null
        : String(body.description)
      : (existing.description ?? null);

    const endAtPatch = Object.prototype.hasOwnProperty.call(body, "endAt")
      ? body.endAt
        ? new Date(body.endAt)
        : null
      : (existing.endAt ?? null);

    const existingBanner = normalizeCampBannerVariant(existing.bannerVariant ?? "A");
    const bannerVariantPatch = Object.prototype.hasOwnProperty.call(body, "bannerVariant")
      ? normalizeCampBannerVariant(body.bannerVariant)
      : existingBanner;

    const bannerImageUrlPatch = Object.prototype.hasOwnProperty.call(body, "bannerImageUrl")
      ? sanitizeBannerImageUrl(body.bannerImageUrl)
      : (existing.bannerImageUrl ?? null);

    let assigneesPatch: string[] | undefined;
    if (Object.prototype.hasOwnProperty.call(body, "assignedStaffUserIds")) {
      const san = await normalizeCampAssignableUserIds(existing.bloodBankId as string, body.assignedStaffUserIds);
      if (!san.ok) return NextResponse.json({ success: false, message: san.message }, { status: 400 });
      assigneesPatch = san.ids;
    }

    const updated = await db.bloodBankCamp.update({
      where: { id },
      data: {
        title: body?.title ?? existing.title,
        description: descriptionPatch,
        address: body?.address ?? existing.address,
        city: body?.city ?? existing.city,
        district: body?.district ?? existing.district,
        state: body?.state ?? existing.state,
        pincode: body?.pincode ?? existing.pincode ?? null,
        latitude: body?.latitude ?? existing.latitude ?? null,
        longitude: body?.longitude ?? existing.longitude ?? null,
        startAt: body?.startAt ? new Date(body.startAt) : existing.startAt,
        endAt: endAtPatch,
        contactName: body?.contactName ?? existing.contactName ?? null,
        contactPhone: body?.contactPhone ?? existing.contactPhone ?? null,
        status: body?.status ?? existing.status,
        bannerVariant: bannerVariantPatch,
        bannerImageUrl: bannerImageUrlPatch,
        ...(assigneesPatch !== undefined ? { assignedStaffUserIds: assigneesPatch } : {}),
      },
    });

    notifyCampAssigneesAfterUpdate({ existing, updated }).catch((e) => console.error("notifyCampAssigneesAfterUpdate:", e));

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to update camp" }, { status: 500 });
  }
}

