import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const settings = await db.systemSetting.findMany();
    const settingsMap = settings.reduce((acc, curr) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {} as Record<string, string>);

    return NextResponse.json({ success: true, data: settingsMap });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, message: "Failed to load settings" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const { settings } = await req.json(); // Expects { settings: { ADMIN_NOTIFY_EMAIL: "admin@example.com" } }
    
    if (!settings || typeof settings !== 'object') {
      return NextResponse.json({ success: false, message: "Invalid settings data" }, { status: 400 });
    }

    const keys = Object.keys(settings);
    
    // Upsert all settings
    const promises = keys.map((key) => {
      const value = String(settings[key]).trim();
      return db.systemSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
    });

    await Promise.all(promises);

    return NextResponse.json({ success: true, message: "Settings updated successfully" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, message: "Failed to update settings" }, { status: 500 });
  }
}
