import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";
import { requireAdmin } from "@/lib/admin-auth";
import { getAuthUserFromRequest } from "@/lib/server-auth";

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

    if (!fullName || !bloodGroup || !mobileNo) {
      return NextResponse.json(
        { success: false, message: "fullName, bloodGroup, and mobileNo are required" },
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
        lastDonationDate: data.lastDonationDate ? String(data.lastDonationDate) : null,
        birthDate: String(data.birthDate ?? "").trim(),
        weight: String(data.weight ?? "").trim(),
        state: String(data.state ?? "").trim(),
        district: String(data.district ?? "").trim(),
        city: String(data.city ?? "").trim(),
        pincode: String(data.pincode ?? "").trim(),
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

function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}

function isUnscopedDonorListing(state: string, district: string, city: string, latParam: string | null) {
  return !state && !district && !city && !latParam;
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const state = url.searchParams.get("state") || "";
    const district = url.searchParams.get("dist") || "";
    const city = url.searchParams.get("city") || "";
    const onlyAvailable = url.searchParams.get("available");
    const latParam = url.searchParams.get("lat");
    const lngParam = url.searchParams.get("lng");
    const radiusParam = url.searchParams.get("radius");

    if (isUnscopedDonorListing(state, district, city, latParam)) {
      const denied = requireAdmin(req);
      if (denied) return denied;

      const bloodDoner = await db.bloodDonors.findMany({
        orderBy: { createdAt: "desc" },
        take: 500,
      });
      return NextResponse.json({ success: true, data: bloodDoner });
    }

    if (latParam && lngParam && radiusParam && radiusParam !== "everywhere") {
      const searchLat = parseFloat(latParam);
      const searchLng = parseFloat(lngParam);
      const searchRadius = parseFloat(radiusParam);

      const allDonors = await db.bloodDonors.findMany();

      const donorsWithDistance = allDonors.map((donor) => {
        if (!donor.latitude || !donor.longitude) {
          return { ...donor, distance: Infinity };
        }
        const distance = getDistanceFromLatLonInKm(
          searchLat,
          searchLng,
          donor.latitude,
          donor.longitude
        );
        return { ...donor, distance };
      });

      const filteredDonors = donorsWithDistance
        .filter((donor) => {
          const anyDonor = donor as { isAvailable?: boolean };
          if (onlyAvailable === "true") return anyDonor.isAvailable !== false;
          return true;
        })
        .filter((donor) => donor.distance <= searchRadius)
        .sort((a, b) => a.distance - b.distance);

      return NextResponse.json({ success: true, data: filteredDonors });
    }

    const bloodDoner = await db.bloodDonors.findMany({
      where: {
        state: state,
        district: district,
        city: city,
        ...(onlyAvailable === "true" ? { isAvailable: true } : {}),
      },
    });
    return NextResponse.json({ success: true, data: bloodDoner });
  } catch (err) {
    return NextResponse.json({ success: false, message: "something Wrong" }, { status: 500 });
  }
}
