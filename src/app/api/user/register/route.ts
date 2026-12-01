import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import bcrypt from "bcryptjs";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { getBloodRequestUnitProgress } from "@/lib/blood-request-quantity";

const BLOOD_GROUPS = new Set(["A-", "A+", "AB-", "AB+", "B-", "B+", "O-", "O+"]);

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
    const id = url.searchParams.get("id") ?? authUser.id;

    if (id !== authUser.id) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    const userData = await db.user.findFirst({
      where: { id },
      include: {
        newses: { orderBy: { createdAt: "desc" } },
        blogs: { orderBy: { createdAt: "desc" } },
        events: { orderBy: { createdAt: "desc" } },
        donors: { orderBy: { createdAt: "desc" } },
        requests: { orderBy: { createdAt: "desc" } },
        _count: true,
        bloodBanks: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!userData) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    const responseOptions = { headers: { "Cache-Control": "private, no-store" } };
    if (url.searchParams.get("view") !== "dashboard") {
      return NextResponse.json({ success: true, userData: omitSecrets(userData) }, responseOptions);
    }

    const requestIds = userData.requests.map((request) => request.id);
    const donorIds = userData.donors.map((donor) => donor.id);
    const [issuedCounts, recordedDonations] = await Promise.all([
      requestIds.length ? db.bloodUnit.groupBy({
        by: ["bloodRequestId"],
        where: { bloodRequestId: { in: requestIds }, status: "ISSUED" },
        _count: { _all: true },
      }) : [],
      donorIds.length ? db.bloodUnit.findMany({
        where: { donorId: { in: donorIds } },
        orderBy: { collectedAt: "desc" },
        select: { id: true, donorId: true, bloodGroup: true, collectedAt: true, bloodBank: { select: { organization: true } } },
      }) : [],
    ]);
    const issuedByRequest = new Map(issuedCounts.map(({ bloodRequestId, _count }) => [bloodRequestId, _count._all]));
    const requests = userData.requests.map((request) => ({
      ...request,
      unitProgress: getBloodRequestUnitProgress(request.bloodQuantity, issuedByRequest.get(request.id) ?? 0),
    }));
    return NextResponse.json({ success: true, userData: { ...omitSecrets(userData), requests, recordedDonations } }, responseOptions);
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

    const fullName = typeof data.fullName === "string" ? data.fullName.trim() : undefined;
    const userName = typeof data.userName === "string" ? data.userName.trim() || null : data.userName;
    const bloodType = typeof data.bloodType === "string" ? data.bloodType.trim() || null : data.bloodType;
    if (
      (data.fullName !== undefined && (!fullName || fullName.length > 120)) ||
      (userName != null && (typeof userName !== "string" || userName.length > 60)) ||
      (bloodType != null && !BLOOD_GROUPS.has(bloodType))
    ) {
      return NextResponse.json({ success: false, message: "Enter a valid name, username and blood group." }, { status: 400 });
    }
    const updatedData = await db.user.update({
      where: { id: authUser.id },
      data: {
        fullName,
        userName,
        bloodType,
      },
    });

    return NextResponse.json({ success: true, data: omitSecrets(updatedData) });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Could not save your profile." }, { status: 500 });
  }
}
