import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const PendingNews = await db.newsBlock.findMany({
      where: {
        status: "PENDING",
      },
    });
    const ApproveNews = await db.newsBlock.findMany({
      where: {
        status: "APPROVED",
      },
    });
    const RejectedNews = await db.newsBlock.findMany({
      where: {
        status: "REJECTED",
      },
    });
    return NextResponse.json({
      success: true,
      PendingNews,
      ApproveNews,
      RejectedNews,
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: err });
  }
}

export async function PUT(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const data = await req.json();

    if (!data.status || !data.id) {
      return NextResponse.json({ success: false, data: null }, { status: 400 });
    }

    const updatedData = await db.newsBlock.update({
      where: { id: data.id },
      data: {
        status: data.status,
      },
    });
    return NextResponse.json({ success: true, data: updatedData });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, data: null }, { status: 400 });
  }
}
