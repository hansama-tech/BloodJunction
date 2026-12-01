import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { requireAdmin } from "@/lib/admin-auth";
import { recordAdminActivity } from "@/lib/admin-activity-server";
import { autoApprovalSettingKey, submissionApprovalCategories, type AutoApprovalSettings } from "@/lib/submission-approval";

export async function GET(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const settings = await db.systemSetting.findMany({
      where: { key: { in: ["ADMIN_NOTIFY_EMAIL", ...submissionApprovalCategories.map(({ key }) => autoApprovalSettingKey(key))] } },
      select: { key: true, value: true },
    });
    const values = new Map(settings.map(({ key, value }) => [key, value]));
    const autoApproval = Object.fromEntries(submissionApprovalCategories.map(({ key }) => [
      key, values.get(autoApprovalSettingKey(key)) === "true",
    ])) as AutoApprovalSettings;
    return NextResponse.json({ success: true, data: { ADMIN_NOTIFY_EMAIL: values.get("ADMIN_NOTIFY_EMAIL") ?? "", autoApproval } }, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, message: "Failed to load settings" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const { category, enabled } = await req.json().catch(() => null) ?? {};
  const entry = submissionApprovalCategories.find(({ key }) => key === category);
  if (!entry || typeof enabled !== "boolean") {
    return NextResponse.json({ success: false, message: "Invalid approval setting." }, { status: 400 });
  }

  try {
    const key = autoApprovalSettingKey(entry.key);
    const value = String(enabled);
    await db.$transaction(async (tx) => {
      const previous = await tx.systemSetting.findUnique({ where: { key }, select: { value: true } });
      if ((previous?.value === "true") === enabled) return;
      await tx.systemSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
      await recordAdminActivity(tx, {
        category: entry.key,
        action: enabled ? "AUTO_APPROVAL_ENABLED" : "AUTO_APPROVAL_DISABLED",
        source: "MANUAL",
        actor: process.env.ADMIN_USERNAME!,
      });
    });
    return NextResponse.json({ success: true, data: { category: entry.key, enabled } });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: "Failed to update approval setting." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const { settings } = await req.json(); // Expects { settings: { ADMIN_NOTIFY_EMAIL: "admin@example.com" } }
    
    if (!settings || typeof settings !== "object" || Object.keys(settings).length !== 1 || typeof settings.ADMIN_NOTIFY_EMAIL !== "string") {
      return NextResponse.json({ success: false, message: "Invalid settings data" }, { status: 400 });
    }

    const addresses = settings.ADMIN_NOTIFY_EMAIL.split(",").map((address: string) => address.trim()).filter(Boolean);
    if (addresses.length > 15 || addresses.some((address: string) => address.length > 254 || !/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(address))) {
      return NextResponse.json({ success: false, message: "Enter valid comma-separated email addresses." }, { status: 400 });
    }
    const value = addresses.join(", ");
    const key = "ADMIN_NOTIFY_EMAIL";
    await db.systemSetting.upsert({ where: { key }, update: { value }, create: { key, value } });

    return NextResponse.json({ success: true, message: "Settings updated successfully" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, message: "Failed to update settings" }, { status: 500 });
  }
}
