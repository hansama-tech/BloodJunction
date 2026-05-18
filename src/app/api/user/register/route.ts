import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import bcrypt from "bcryptjs";
import { getAuthUserFromRequest } from "@/lib/server-auth";

function omitSecrets<T extends { password?: string; passResToken?: string | null }>(user: T) {
  const { password: _p, passResToken: _t, ...safe } = user;
  return safe;
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const email = String(data.email ?? "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ status: "error", message: "Email is required" }, { status: 400 });
    }

    const checkEmail = await db.user.findFirst({ where: { email } });
    if (checkEmail) {
      return NextResponse.json({
        status: "error",
        message: "User already registered",
      });
    }

    const createPayload: Record<string, unknown> = {
      fullName: String(data.fullName ?? "").trim(),
      email,
      userName: data.userName ? String(data.userName).trim() : null,
      bloodType: data.bloodType ? String(data.bloodType).trim() : null,
    };

    if (data.password) {
      const salt = await bcrypt.genSalt(10);
      createPayload.password = await bcrypt.hash(String(data.password), salt);
    } else {
      return NextResponse.json({ success: false, message: "Password is required" }, { status: 400 });
    }

    const RegisterData = await db.user.create({
      data: createPayload as Parameters<typeof db.user.create>[0]["data"],
    });

    return NextResponse.json({ success: true, data: omitSecrets(RegisterData) });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Registration failed" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const authUser = getAuthUserFromRequest(req);
    if (!authUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "id is required" }, { status: 400 });
    }

    if (id !== authUser.id) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    const userData = await db.user.findFirst({
      where: { id },
      include: {
        newses: true,
        blogs: true,
        events: true,
        donors: true,
        requests: true,
        _count: true,
        bloodBanks: true,
      },
    });

    if (!userData) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, userData: omitSecrets(userData) });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to load profile" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const authUser = getAuthUserFromRequest(req);
    if (!authUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();
    if (!data?.id) {
      return NextResponse.json({ success: false, data: null }, { status: 400 });
    }

    if (String(data.id) !== authUser.id) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    const updatedData = await db.user.update({
      where: { id: authUser.id },
      data: {
        fullName: data.fullName ? String(data.fullName).trim() : undefined,
        userName: data.userName ? String(data.userName).trim() : undefined,
        bloodType: data.bloodType ? String(data.bloodType).trim() : undefined,
      },
    });

    return NextResponse.json({ success: true, data: omitSecrets(updatedData) });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, data: null }, { status: 400 });
  }
}
