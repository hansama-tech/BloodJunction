import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const PendingBlog = await db.blogBlock.findMany({
      where: {
        status: "PENDING",
      },
    });
    const ApproveBlog = await db.blogBlock.findMany({
      where: {
        status: "APPROVED",
      },
    });
    const RejectedBlog = await db.blogBlock.findMany({
      where: {
        status: "REJECTED",
      },
    });
    return NextResponse.json({
      success: true,
      PendingBlog,
      ApproveBlog,
      RejectedBlog,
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

    const updatedData = await db.blogBlock.update({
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
