import { NextResponse } from "next/server";
import { db } from "../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import { haversineKm, parseRadiusKmQuery, roundKm } from "@/lib/geo";
import { DEFAULT_WHOLE_BLOOD_REST_DAYS, enrichDonorRow } from "@/lib/donor-eligibility";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = params;
    const access = await canOperateBloodBank(user.id, id);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    const bank = await db.bloodBank.findFirst({
      where: { id },
      select: { state: true, district: true, city: true, latitude: true, longitude: true },
    });
    if (!bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });

    const url = new URL(req.url);
    const bloodGroup = url.searchParams.get("bloodGroup");
    const onlyAvailable = url.searchParams.get("available") === "true";
    const contactReady = url.searchParams.get("contactReady") === "true";
    const radiusKm = parseRadiusKmQuery(url.searchParams.get("radiusKm"));

    const restDays =
      Number.isFinite(Number(process.env.DONOR_REST_DAYS)) && Number(process.env.DONOR_REST_DAYS) > 0
        ? Math.min(400, Math.floor(Number(process.env.DONOR_REST_DAYS)))
        : DEFAULT_WHOLE_BLOOD_REST_DAYS;

    const prismaAvailableFilter = onlyAvailable && !contactReady;

    const coordsOk =
      bank.latitude != null &&
      bank.longitude != null &&
      Number.isFinite(bank.latitude) &&
      Number.isFinite(bank.longitude);

    /** State-scoped so walk‑in donors aren’t hidden when their `district` differs from the branch (same state as walk‑in rules). */
    if (radiusKm && coordsOk) {
      const donors = await db.bloodDonors.findMany({
        where: {
          state: bank.state,
          ...(bloodGroup ? { bloodGroup } : {}),
          ...(prismaAvailableFilter ? { isAvailable: true } : {}),
        },
        orderBy: { updatedAt: "desc" },
        take: 500,
      });

      let enriched = donors.map((d) => enrichDonorRow(d, restDays));
      if (contactReady) {
        enriched = enriched.filter((d) => d.isAvailable !== false && d.intervalEligible);
      }

      const withDistance = enriched
        .filter((d) => d.latitude != null && d.longitude != null)
        .map((d) => {
          const km = haversineKm(bank.latitude!, bank.longitude!, d.latitude!, d.longitude!);
          return { ...d, distanceKm: roundKm(km) };
        })
        .filter((d) => d.distanceKm <= radiusKm!)
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 200);

      const donorsWithCoordinates = enriched.filter((d) => d.latitude != null && d.longitude != null).length;
      const missingCoordinatesCount = enriched.length - donorsWithCoordinates;

      return NextResponse.json({
        success: true,
        data: withDistance,
        meta: {
          radiusKm,
          mode: "radius" as const,
          restDays,
          contactReady,
          scannedInDistrict: donors.length,
          donorsWithCoordinates,
          missingCoordinatesCount,
          inRadiusCount: withDistance.length,
        },
      });
    }

    // Whole district (+ state)—do not demand exact bank.city spelling (often mismatched on forms).
    const donors = await db.bloodDonors.findMany({
      where: {
        state: bank.state,
        ...(bloodGroup ? { bloodGroup } : {}),
        ...(prismaAvailableFilter ? { isAvailable: true } : {}),
      },
      orderBy: { updatedAt: "desc" },
      take: 200,
    });

    let enrichedRows = donors.map((d) => enrichDonorRow(d, restDays));
    if (contactReady) {
      enrichedRows = enrichedRows.filter((d) => d.isAvailable !== false && d.intervalEligible);
    }

    const metaLegacy =
      radiusKm && !coordsOk
        ? { radiusKmIgnored: true as const, reason: "blood_bank_coordinates_missing" as const }
        : undefined;

    return NextResponse.json({
      success: true,
      data: enrichedRows,
      meta: {
        restDays,
        contactReady,
        ...(metaLegacy || {}),
      },
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to fetch donors" }, { status: 500 });
  }
}

