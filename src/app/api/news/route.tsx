import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";

export async function POST(req: Request) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();

    const newsData = await db.newsBlock.create({
      data: { ...data, userId: user.id, status: "PENDING" },
    });

    return NextResponse.json({ success: true, data: newsData });
  } catch (err) {
    return NextResponse.json({ success: false, message: "something wrong " });
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const newsId = url.searchParams.get("newsId");

  try {
    if (newsId) {
      const blogData = await db.newsBlock.findFirst({
        where: {
          status: "APPROVED",
          id: newsId,
        },
      });
      return NextResponse.json({ success: true, data: blogData });
    } else {
      const blogData = await db.newsBlock.findMany({
        where: {
          status: "APPROVED",
        },
      });
      return NextResponse.json({ success: true, data: blogData });
    }
  } catch (err) {
    return NextResponse.json({ success: false, message: err });
  }
}
