import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import {
  findBloodBankByIdOrSlug,
  normalizeBloodBankSlug,
  validateBloodBankSlug,
} from "@/lib/bloodbank-slug";
import { normalizeReceiptLang } from "@/lib/blood-issue-receipt-i18n";
import { normalizeInventoryMode } from "@/lib/bloodbank-inventory";
import { normalizeReceiptPrintLayout } from "@/lib/blood-issue-receipt-layout";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const bankRow = await findBloodBankByIdOrSlug(params.id);
    if (!bankRow) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });

    const access = await canOperateBloodBank(user.id, bankRow.id, { allowUnapproved: true });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const data = await req.json();
    if (bankRow.status !== "APPROVED" && (data.inventoryMode !== undefined || data.organizationId !== undefined)) {
      return NextResponse.json({ success: false, message: "This branch must be approved before changing operational settings." }, { status: 403 });
    }

    const patch: Record<string, unknown> = {
      organization: data.organization,
      address: data.address,
      city: data.city,
      district: data.district,
      state: data.state,
      pincode: data.pincode,
      fullAddress: data.fullAddress ?? undefined,
      latitude: data.latitude ?? undefined,
      longitude: data.longitude ?? undefined,
      mobileNo: data.mobileNo,
      altMobileNo: data.altMobileNo,
      email: data.email,
      website: data.website,
      serviceTime: data.serviceTime,
    };

    if (data.slug !== undefined) {
      if (data.slug === null || String(data.slug).trim() === "") {
        patch.slug = null;
      } else {
        const normalized = normalizeBloodBankSlug(String(data.slug));
        const check = validateBloodBankSlug(normalized);
        if (!check.ok) {
          return NextResponse.json({ success: false, message: check.message }, { status: 400 });
        }
        const taken = await db.bloodBank.findFirst({
          where: { slug: normalized, NOT: { id: bankRow.id } },
          select: { id: true },
        });
        if (taken) {
          return NextResponse.json({ success: false, message: "This friendly URL is already taken." }, { status: 409 });
        }
        patch.slug = normalized;
      }
    }

    if (data.receiptLanguage !== undefined) {
      patch.receiptLanguage = normalizeReceiptLang(data.receiptLanguage);
    }

    if (data.inventoryMode !== undefined) {
      patch.inventoryMode = normalizeInventoryMode(data.inventoryMode);
    }

    if (data.receiptPrintLayout !== undefined) {
      patch.receiptPrintLayout = normalizeReceiptPrintLayout(data.receiptPrintLayout);
    }

    if (data.organizationId !== undefined) {
      const branch = await db.bloodBank.findFirst({
        where: { id: bankRow.id },
        select: { userId: true },
      });
      if (!branch || branch.userId !== user.id) {
        return NextResponse.json({ success: false, message: "Only the branch owner can link an organization" }, { status: 403 });
      }
      if (data.organizationId === null || data.organizationId === "") {
        patch.organizationId = null;
      } else {
        const org = await db.bloodBankOrganization.findFirst({
          where: { id: data.organizationId },
          select: { ownerUserId: true },
        });
        if (!org || org.ownerUserId !== user.id) {
          return NextResponse.json({ success: false, message: "Invalid organization" }, { status: 403 });
        }
        patch.organizationId = data.organizationId;
      }
    }

    const updated = await db.bloodBank.update({
      where: { id: bankRow.id },
      data: patch as any,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to update blood bank." }, { status: 500 });
  }
}
