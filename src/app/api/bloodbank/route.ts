import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import {
  ensureUniqueBloodBankSlug,
  findBloodBankByIdOrSlug,
  normalizeBloodBankSlug,
  suggestBloodBankSlug,
  validateBloodBankSlug,
} from "@/lib/bloodbank-slug";
import { notifyBloodBankSubmitted } from "@/lib/bloodbank-notify";
import { enrichBloodBankStockForPublic } from "@/lib/bloodbank-inventory";

async function canViewBloodBank(
  bank: { id: string; status: string; userId: string | null },
  viewerUserId?: string
): Promise<boolean> {
  if (bank.status === "APPROVED") return true;
  if (!viewerUserId) return false;
  if (bank.userId === viewerUserId) return true;
  const access = await canOperateBloodBank(viewerUserId, bank.id);
  return access.ok;
}

export async function POST(req: Request) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();
    const organization = String(data.organization ?? "").trim();
    if (!organization) {
      return NextResponse.json({ success: false, message: "Organization name is required" }, { status: 400 });
    }

    let slug: string | null = null;
    if (data.slug != null && String(data.slug).trim() !== "") {
      const normalized = normalizeBloodBankSlug(String(data.slug));
      const check = validateBloodBankSlug(normalized);
      if (!check.ok) {
        return NextResponse.json({ success: false, message: check.message }, { status: 400 });
      }
      slug = await ensureUniqueBloodBankSlug(normalized);
    } else {
      const suggested = suggestBloodBankSlug(organization, String(data.city ?? ""));
      if (suggested) {
        const check = validateBloodBankSlug(suggested);
        if (check.ok) slug = await ensureUniqueBloodBankSlug(suggested);
      }
    }

    // If the owner already has at least one APPROVED blood bank,
    // auto-approve this new branch — no need to re-verify the same trusted owner.
    const existingApproved = await db.bloodBank.findFirst({
      where: { userId: user.id, status: "APPROVED" },
      select: { id: true },
    });
    const autoApprove = existingApproved !== null;
    const initialStatus = autoApprove ? "APPROVED" : "PENDING";

    const bloodBankData = await db.bloodBank.create({
      data: {
        organization,
        slug,
        state: String(data.state ?? "").trim(),
        district: String(data.district ?? "").trim(),
        city: String(data.city ?? "").trim(),
        pincode: String(data.pincode ?? "").trim(),
        address: String(data.address ?? "").trim(),
        mobileNo: String(data.mobileNo ?? "").trim(),
        altMobileNo: data.altMobileNo ? String(data.altMobileNo).trim() : null,
        email: data.email ? String(data.email).trim() : null,
        website: data.website ? String(data.website).trim() : null,
        serviceTime: data.serviceTime ? String(data.serviceTime).trim() : null,
        image: data.image ? String(data.image).trim() : null,
        licenseDocUrl: data.licenseDocUrl ? String(data.licenseDocUrl).trim() : null,
        fullAddress: data.fullAddress ? String(data.fullAddress).trim() : null,
        latitude: typeof data.latitude === "number" ? data.latitude : null,
        longitude: typeof data.longitude === "number" ? data.longitude : null,
        userId: user.id,
        status: initialStatus,
      },
    });

    // Only notify admin for new (pending) registrations, not auto-approved branches
    if (!autoApprove) {
      notifyBloodBankSubmitted(bloodBankData, user.id).catch(console.error);
    }

    return NextResponse.json({ success: true, data: bloodBankData });
  } catch (err) {
    return NextResponse.json({ success: false, message: "something wrong " });
  }
}

// Haversine formula to calculate the distance between two latitude/longitude points in kilometers
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
    ;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
}

function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const state = url.searchParams.get("state") || "";
    const district = url.searchParams.get("dist") || "";
    const city = url.searchParams.get("city") || "";
    const BlodBankId = url.searchParams.get("bloodbankId");

    // Radius search parameters
    const latParam = url.searchParams.get("lat");
    const lngParam = url.searchParams.get("lng");
    const radiusParam = url.searchParams.get("radius");

    if (BlodBankId) {
      const bank = await findBloodBankByIdOrSlug(BlodBankId);
      if (!bank) {
        return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
      }

      const viewer = getAuthUserFromRequest(req);
      const allowed = await canViewBloodBank(bank, viewer?.id);
      if (!allowed) {
        return NextResponse.json(
          {
            success: false,
            message:
              bank.status === "PENDING"
                ? "This blood bank is pending admin approval and is not public yet."
                : "This blood bank is not available.",
            status: bank.status,
          },
          { status: 403 }
        );
      }

      const bloodBankDetails = [await enrichBloodBankStockForPublic(bank)];
      let siblings: typeof bloodBankDetails = [];
      let organization: { id: string; name: string } | null = null;

      if (bank.organizationId) {
        const org = await db.bloodBankOrganization.findUnique({
          where: { id: bank.organizationId },
          select: { id: true, name: true },
        });
        if (org) organization = org;

        const viewerCanOperate =
          viewer?.id != null && (await canOperateBloodBank(viewer.id, bank.id)).ok;

        const siblingRows = await db.bloodBank.findMany({
          where: {
            organizationId: bank.organizationId,
            id: { not: bank.id },
            ...(viewerCanOperate ? {} : { status: "APPROVED" }),
          },
          orderBy: [{ state: "asc" }, { city: "asc" }],
        });
        siblings = await Promise.all(siblingRows.map((b) => enrichBloodBankStockForPublic(b)));
      }

      return NextResponse.json({
        success: true,
        data: bloodBankDetails,
        siblings,
        organization,
      });
    } else {
      // If we have precise coordinates and a radius limit
      if (latParam && lngParam && radiusParam && radiusParam !== "everywhere") {
        const searchLat = parseFloat(latParam);
        const searchLng = parseFloat(lngParam);
        const searchRadius = parseFloat(radiusParam);

        // Fetch all approved banks to filter in memory
        const allBanks = await db.bloodBank.findMany({
          where: {
            status: "APPROVED"
          }
        });

        const banksWithDistance = allBanks.map((bank) => {
          if (!bank.latitude || !bank.longitude) {
            return { ...bank, distance: Infinity };
          }
          const distance = getDistanceFromLatLonInKm(
            searchLat,
            searchLng,
            bank.latitude,
            bank.longitude
          );
          return { ...bank, distance };
        });

        const filteredBanks = banksWithDistance
          .filter((bank) => bank.distance <= searchRadius)
          .sort((a, b) => a.distance - b.distance);

        return NextResponse.json({ success: true, data: filteredBanks });

      } else {
        // Classic string-match fallback
        const bloodBankData = await db.bloodBank.findMany({
          where: {
            status: "APPROVED",
            state: state,
            district: district,
          },
        });
        return NextResponse.json({ success: true, data: bloodBankData });
      }
    }
  } catch (err) {
    return NextResponse.json({ success: false, message: "something wrong" });
  }
}
