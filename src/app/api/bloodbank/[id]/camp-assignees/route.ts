import { NextResponse } from "next/server";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank, listCampAssignableStaff } from "@/lib/bloodbank-access";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(_req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = params;
    const access = await canOperateBloodBank(user.id, id);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const data = await listCampAssignableStaff(id);
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ success: false, message: "Failed to load assignees" }, { status: 500 });
  }
}
