import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";
import { verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ success: false, message: "Unauthorized: Missing or invalid token" }, { status: 401 });
    }

    const token = authHeader.split(" ")[1];
    const decodedToken = verifyToken(token);

    if (!decodedToken) {
      return NextResponse.json({ success: false, message: "Unauthorized: Invalid or expired token" }, { status: 401 });
    }

    const data = await req.json();

    // Ensure the blog is created by the authenticated user if required
    // data.userId = (decodedToken as any).id; 

    const blogData = await db.blogBlock.create({ data });

    return NextResponse.json({ success: true, data: blogData });
  } catch (err) {
    return NextResponse.json({ success: false, message: "something wrong " });
  }
}

export async function GET(req: Request) {
  // const url = new URL(req.url)
  // const blogId  =url.searchParams.get("blogId")

  const url = new URL(req.url);
  const blogId = url.searchParams.get("blogId");
  try {
    if (blogId) {
      const blogData = await db.blogBlock.findFirst({
        where: {
          status: "APPROVED",
          id: blogId
        },
      });
      return NextResponse.json({ success: true, data: blogData });
    } else {
      const blogData = await db.blogBlock.findMany({
        where: {
          status: "APPROVED",
        },
      });
      return NextResponse.json({ success: true, data: blogData });
    }

  } catch (err) {
    return NextResponse.json({ success: false, message: blogId });
  }
}
