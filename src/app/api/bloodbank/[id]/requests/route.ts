import { NextResponse } from "next/server";
import { db } from "../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import { haversineKm, parseRadiusKmQuery, roundKm } from "@/lib/geo";
import { getBloodRequestUnitProgress } from "@/lib/blood-request-quantity";
import type { Prisma } from "@prisma/client";

const requestInclude = { _count: { select: { issuedUnits: { where: { status: "ISSUED" } } } } } satisfies Prisma.BloodRequestInclude;

function normTerritory(s: string) {
  return (s || "").trim().toLowerCase().replace(/\s+/g, " ");
}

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
      select: { district: true, city: true, state: true, latitude: true, longitude: true },
    });
    if (!bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });

    const bankState = (bank.state || "").trim();
    const bankDistrict = (bank.district || "").trim();

    const url = new URL(req.url);
    const scope = url.searchParams.get("scope") || "open"; // open | claimed | all
    if (scope !== "open" && scope !== "claimed" && scope !== "all") {
      return NextResponse.json({ success: false, message: "Invalid request scope" }, { status: 400 });
    }
    const radiusKm = parseRadiusKmQuery(url.searchParams.get("radiusKm"));

    const coordsOk =
      bank.latitude != null &&
      bank.longitude != null &&
      Number.isFinite(bank.latitude) &&
      Number.isFinite(bank.longitude);

    const where: Prisma.BloodRequestWhereInput = {};
    if (scope === "open") {
      where.stage = "OPEN";
      where.status = "PENDING";
      where.state = { equals: bankState, mode: "insensitive" };
      where.district = { equals: bankDistrict, mode: "insensitive" };
    } else if (scope === "claimed") {
      where.assignedBloodBankId = id;
      where.OR = [{ stage: "CLAIMED", status: "PENDING" }, { stage: "FULFILLED" }];
    } else if (scope === "all") {
      where.state = bankState;
      where.district = bankDistrict;
    }

    let records = await db.bloodRequest.findMany({
      where,
      include: requestInclude,
      orderBy: { createdAt: "desc" },
      ...(scope === "claimed" ? {} : radiusKm ? { take: 600 } : {}),
    });

    const ns = normTerritory(bankState);
    const nd = normTerritory(bankDistrict);
    if (records.length === 0 && scope === "open" && nd !== "") {
      const broad = await db.bloodRequest.findMany({
        where: { stage: "OPEN", status: "PENDING" },
        include: requestInclude,
        orderBy: { createdAt: "desc" },
        take: radiusKm ? 800 : 400,
      });
      records = broad.filter((r) => normTerritory(r.state) === ns && normTerritory(r.district) === nd);
    }
    const requests = records.map(({ _count, ...record }) => ({
      ...record,
      unitProgress: getBloodRequestUnitProgress(record.bloodQuantity, _count.issuedUnits),
    }));

    if (radiusKm && coordsOk && (scope === "open" || scope === "all")) {
      const withinRadius: Array<(typeof requests)[number] & { distanceKm: number }> = [];
      for (const r of requests) {
        if (r.latitude == null || r.longitude == null) continue;
        if (!Number.isFinite(r.latitude) || !Number.isFinite(r.longitude)) continue;
        const km = haversineKm(bank.latitude!, bank.longitude!, r.latitude, r.longitude);
        const distanceKm = roundKm(km);
        if (distanceKm <= radiusKm) withinRadius.push({ ...r, distanceKm });
      }
      withinRadius.sort((a, b) => a.distanceKm - b.distanceKm);
      const sliced = withinRadius.slice(0, 200);

      // Many submissions omit map coordinates — append same-district OPEN rows without GPS so lists are not blank.
      const noGpsRequests = requests.filter((r) => {
        const missingGps =
          r.latitude == null ||
          r.longitude == null ||
          !Number.isFinite(r.latitude) ||
          !Number.isFinite(r.longitude);
        return Boolean(missingGps);
      });
      const gpsIds = new Set(sliced.map((x) => x.id));
      let appended = noGpsRequests.filter((r) => !gpsIds.has(r.id)).slice(0, 150);

      let data: Array<(typeof requests)[number] & { distanceKm?: number }> = [...sliced, ...appended];

      /** All district rows have GPS but every pin is farther than radiusKm → list was blank. Fall back to km-sorted district list (still useful). */
      if (data.length === 0 && requests.length > 0) {
        const withKm: Array<(typeof requests)[number] & { distanceKm: number }> = [];
        for (const r of requests) {
          if (r.latitude == null || r.longitude == null) continue;
          if (!Number.isFinite(r.latitude) || !Number.isFinite(r.longitude)) continue;
          const km = haversineKm(bank.latitude!, bank.longitude!, r.latitude, r.longitude);
          withKm.push({ ...r, distanceKm: roundKm(km) });
        }
        withKm.sort((a, b) => a.distanceKm - b.distanceKm);
        const ids = new Set(withKm.map((x) => x.id));
        const tailNoGps = requests.filter((r) => !ids.has(r.id)).slice(0, 100);
        data = [...withKm.slice(0, 200), ...tailNoGps];
        appended = tailNoGps;
        return NextResponse.json({
          success: true,
          data,
          meta: {
            radiusKm,
            mode: "radius" as const,
            inRadiusWithGps: 0,
            appendedWithoutCoordinates: tailNoGps.length,
            noneWithinRadiusShowingNearest: true as const,
          },
        });
      }

      return NextResponse.json({
        success: true,
        data,
        meta: {
          radiusKm,
          mode: "radius" as const,
          inRadiusWithGps: sliced.length,
          appendedWithoutCoordinates: appended.length,
        },
      });
    }

    if (radiusKm && !coordsOk && (scope === "open" || scope === "all")) {
      return NextResponse.json({
        success: true,
        data: requests,
        meta: { radiusKmIgnored: true as const, reason: "blood_bank_coordinates_missing" as const },
      });
    }

    return NextResponse.json({ success: true, data: requests });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to fetch requests" }, { status: 500 });
  }
}

