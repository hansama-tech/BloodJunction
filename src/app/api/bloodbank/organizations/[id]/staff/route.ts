import { NextResponse } from "next/server";
import { db } from "../../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = params;
    const org = await db.bloodBankOrganization.findFirst({ where: { id }, select: { ownerUserId: true } });
    if (!org) return NextResponse.json({ success: false, message: "Organization not found" }, { status: 404 });
    if (org.ownerUserId !== user.id) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const staff = await db.bloodBankStaff.findMany({
      where: { organizationId: id as any },
      include: { user: { select: { id: true, fullName: true, email: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: staff });
  } catch {
    return NextResponse.json({ success: false, message: "Failed to fetch staff" }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = params;
    const org = await db.bloodBankOrganization.findFirst({ where: { id }, select: { ownerUserId: true } });
    if (!org) return NextResponse.json({ success: false, message: "Organization not found" }, { status: 404 });
    if (org.ownerUserId !== user.id) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const email = body?.email as string;
    const role = (body?.role as string) || "STAFF";
    if (!email) return NextResponse.json({ success: false, message: "email is required" }, { status: 400 });

    const targetUser = await db.user.findFirst({ where: { email }, select: { id: true } });
    if (!targetUser) return NextResponse.json({ success: false, message: "User not found (ask them to register first)" }, { status: 404 });

    const staff = await db.bloodBankStaff.upsert({
      where: { organizationId_userId: { organizationId: id as any, userId: targetUser.id as any } } as any,
      update: { role: role as any },
      create: { organizationId: id as any, userId: targetUser.id as any, role: role as any },
    });

    return NextResponse.json({ success: true, data: staff });
  } catch {
    return NextResponse.json({ success: false, message: "Failed to add staff" }, { status: 500 });
  }
}

