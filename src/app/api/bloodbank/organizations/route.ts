import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";

export async function GET(req: Request) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const orgs = await db.bloodBankOrganization.findMany({
      where: { ownerUserId: user.id as any },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ success: true, data: orgs });
  } catch {
    return NextResponse.json({ success: false, message: "Failed to fetch organizations" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { name } = await req.json();
    if (!name) return NextResponse.json({ success: false, message: "name is required" }, { status: 400 });

    const org = await db.bloodBankOrganization.create({
      data: { name, ownerUserId: user.id as any },
    });
    return NextResponse.json({ success: true, data: org });
  } catch {
    return NextResponse.json({ success: false, message: "Failed to create organization" }, { status: 500 });
  }
}

