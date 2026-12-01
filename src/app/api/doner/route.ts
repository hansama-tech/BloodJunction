import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";
import { requireAdmin } from "@/lib/admin-auth";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { publicDonorSelect } from "@/lib/public-blood-records";
import { getRadiusSearch, getRegionFilters, indiaToday, isCalendarDate, latitudeRange, nearLocation, normalizeBloodGroup, phoneLink, PUBLIC_SEARCH_LIMIT } from "@/lib/public-directory";

const BLOOD_GROUPS = new Set(["A-", "A+", "AB-", "AB+", "B-", "B+", "O-", "O+"]);

export async function POST(req: Request) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();
    const fullName = String(data.fullName ?? "").trim();
    const bloodGroup = String(data.bloodGroup ?? "").trim();
    const mobileNo = String(data.mobileNo ?? "").trim();
    const birthDate = String(data.birthDate ?? "").trim();
    const lastDonationDate = String(data.lastDonationDate ?? "").trim();
    const weight = Number(data.weight);
    const state = String(data.state ?? "").trim();
    const district = String(data.district ?? "").trim();
    const city = String(data.city ?? "").trim();
    const pincode = String(data.pincode ?? "").trim();
    const today = indiaToday();

    if (!fullName || !bloodGroup || !phoneLink(mobileNo) || !state || !district || !city || !pincode ||
        !isCalendarDate(birthDate) || birthDate >= today || !Number.isFinite(weight) || weight <= 0 ||
        (lastDonationDate && (!isCalendarDate(lastDonationDate) || lastDonationDate < birthDate || lastDonationDate > today))) {
      return NextResponse.json(
        { success: false, message: "Check the donor name, contact number, dates, weight and location." },
        { status: 400 }
      );
    }
    if (!BLOOD_GROUPS.has(bloodGroup)) {
      return NextResponse.json({ success: false, message: "Invalid blood group" }, { status: 400 });
    }

    const now = new Date();
    const donerData = await db.bloodDonors.create({
      data: {
        userId: user.id,
        fullName,
        email: data.email ? String(data.email).trim() : null,
        bloodGroup,
        gender: String(data.gender ?? "").trim(),
        mobileNo,
        lastDonationDate: lastDonationDate || null,
        birthDate,
        weight: String(weight),
        state,
        district,
        city,
        pincode,
        village: String(data.village ?? "").trim(),
        fullAddress: data.fullAddress ? String(data.fullAddress).trim() : null,
        latitude: typeof data.latitude === "number" ? data.latitude : null,
        longitude: typeof data.longitude === "number" ? data.longitude : null,
        smsAlert: String(data.smsAlert ?? "").trim(),
        isAvailable: typeof data?.isAvailable === "boolean" ? data.isAvailable : true,
        availabilityUpdatedAt: now,
      },
    });

    return NextResponse.json({ success: true, donerData });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Something went wrong" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const query = new URL(req.url).searchParams;
    const region = getRegionFilters(query);
    const radius = getRadiusSearch(query);
    const rawGroup = query.get("bloodGroup");
    const bloodGroup = normalizeBloodGroup(rawGroup);

    if (radius === false || (rawGroup && !bloodGroup)) {
      return NextResponse.json({ success: false, message: "Choose a valid blood group and search area." }, { status: 400 });
    }
    if (!radius && !bloodGroup && Object.keys(region).length === 0) {
      const denied = requireAdmin(req);
      if (denied) return denied;
      const data = await db.bloodDonors.findMany({ orderBy: { createdAt: "desc" }, take: 500 });
      return NextResponse.json({ success: true, data }, { headers: { "Cache-Control": "private, no-store" } });
    }

    const base = { isAvailable: true, ...(bloodGroup && { bloodGroup }) };
    if (radius) {
      const rows = await db.bloodDonors.findMany({
        where: { ...base, latitude: latitudeRange(radius) },
        select: { ...publicDonorSelect, latitude: true, longitude: true },
      });
      const matches = nearLocation(rows, radius);
      const data = matches.slice(0, PUBLIC_SEARCH_LIMIT).map(({ latitude, longitude, distance, ...donor }) => ({
        ...donor, distance: Math.max(5, Math.ceil(distance / 5) * 5),
      }));
      return NextResponse.json({ success: true, data, hasMore: matches.length > PUBLIC_SEARCH_LIMIT });
    }

    const data = await db.bloodDonors.findMany({
      where: { ...base, ...region },
      select: publicDonorSelect,
      orderBy: { createdAt: "desc" },
      take: PUBLIC_SEARCH_LIMIT + 1,
    });
    return NextResponse.json({ success: true, data: data.slice(0, PUBLIC_SEARCH_LIMIT), hasMore: data.length > PUBLIC_SEARCH_LIMIT });
  } catch {
    return NextResponse.json({ success: false, message: "Could not search for donors." }, { status: 500 });
  }
}
