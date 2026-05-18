import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { db } from "../../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import {
  DEFAULT_WHOLE_BLOOD_REST_DAYS,
  enrichDonorRow,
  isFirstEligibleWithinSoonWindow,
} from "@/lib/donor-eligibility";
import { haversineKm, parseRadiusKmQuery, roundKm } from "@/lib/geo";

type Pool = "all" | "ready" | "soon";

type DonorWithUser = Prisma.BloodDonorsGetPayload<{
  include: { User: { select: { userName: true; email: true } } };
}>;

type SearchRow = ReturnType<typeof enrichDonorRow<DonorWithUser>> & {
  registryUserName: string | null;
  registryEmail: string | null;
  distanceKm?: number;
  /** True when donor home district equals this branch — used only for sorting, stripped from API payloads. */
  sameBankDistrict?: boolean;
};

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
      select: { state: true, district: true, latitude: true, longitude: true },
    });
    if (!bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });

    const url = new URL(req.url);
    const q = (url.searchParams.get("q") || "").trim();
    const pool = (url.searchParams.get("pool") || "all") as Pool;
    const radiusKm = parseRadiusKmQuery(url.searchParams.get("radiusKm"));
    const soonWindow =
      Number.isFinite(Number(process.env.SOON_ELIGIBLE_DAYS)) && Number(process.env.SOON_ELIGIBLE_DAYS) > 0
        ? Math.min(60, Math.floor(Number(process.env.SOON_ELIGIBLE_DAYS)))
        : 14;

    const restDays =
      Number.isFinite(Number(process.env.DONOR_REST_DAYS)) && Number(process.env.DONOR_REST_DAYS) > 0
        ? Math.min(400, Math.floor(Number(process.env.DONOR_REST_DAYS)))
        : DEFAULT_WHOLE_BLOOD_REST_DAYS;

    if (q.length < 2) {
      return NextResponse.json({
        success: true,
        data: [],
        meta: { hint: "Type at least 2 characters (name, email, mobile, or username)." },
      });
    }

    const bankState = (bank.state || "").trim();
    const bankDistrict = (bank.district || "").trim();

    /** Same-state only — branch district can differ from walk‑in donor `district`; strict bank.district hid linked donors after email walk‑in. */

    const userHits = await db.user.findMany({
      where: {
        OR: [{ userName: { contains: q } }, { email: { contains: q } }],
      },
      select: { id: true },
      take: 80,
    });
    const userIds = userHits.map((u: { id: string }) => u.id);

    const donors = await db.bloodDonors.findMany({
      where: {
        state: bankState,
        OR: [
          { fullName: { contains: q } },
          { email: { contains: q } },
          { mobileNo: { contains: q } },
          ...(userIds.length ? [{ userId: { in: userIds as any } }] : []),
        ],
      },
      include: {
        User: { select: { userName: true, email: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 120,
    });

    let rows: SearchRow[] = donors.map((d: DonorWithUser) => {
      const base = enrichDonorRow(d, restDays);
      const userName = base.User?.userName ?? null;
      return {
        ...base,
        registryUserName: userName,
        registryEmail: base.User?.email ?? base.email ?? null,
        sameBankDistrict:
          !!(bankDistrict && (base.district || "").trim().toLowerCase() === bankDistrict.toLowerCase()),
      };
    });

    const stripUserKey = (row: SearchRow) => {
      const { User: _removed, ...rest } = row;
      return rest;
    };

    if (pool === "ready") {
      rows = rows.filter((d: SearchRow) => d.isAvailable !== false && d.intervalEligible);
    } else if (pool === "soon") {
      rows = rows.filter(
        (d: SearchRow) =>
          d.isAvailable !== false &&
          !d.intervalEligible &&
          d.coolingOffUntil != null &&
          isFirstEligibleWithinSoonWindow(d.coolingOffUntil, soonWindow)
      );
    }

    const coordsOk =
      bank.latitude != null &&
      bank.longitude != null &&
      Number.isFinite(bank.latitude) &&
      Number.isFinite(bank.longitude);

    let radiusIgnored = false;
    if (radiusKm && coordsOk) {
      rows = rows
        .filter((d: SearchRow) => d.latitude != null && d.longitude != null)
        .map((d: SearchRow) => {
          const km = haversineKm(bank.latitude!, bank.longitude!, d.latitude!, d.longitude!);
          return { ...d, distanceKm: roundKm(km) };
        })
        .filter((d: SearchRow) => (d.distanceKm ?? 0) <= radiusKm!)
        .sort((a: SearchRow, b: SearchRow) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
    } else if (radiusKm && !coordsOk) {
      radiusIgnored = true;
    }

    const rankTime = (row: SearchRow & { sameBankDistrict?: boolean; updatedAt?: Date | string | null }) => {
      const u = row.updatedAt;
      const n = u instanceof Date ? u.getTime() : typeof u === "string" ? new Date(u).getTime() : 0;
      return Number.isFinite(n) ? n : 0;
    };
    rows.sort((a, b) => {
      if (a.sameBankDistrict !== b.sameBankDistrict) return a.sameBankDistrict ? -1 : 1;
      return rankTime(b as any) - rankTime(a as any);
    });
    type RowWithDistrictFlag = SearchRow & { sameBankDistrict?: boolean };
    const capped = rows.slice(0, 25).map((r: RowWithDistrictFlag) => {
      const { sameBankDistrict: _sd, ...rest } = r;
      return stripUserKey(rest as SearchRow);
    });

    return NextResponse.json({
      success: true,
      data: capped,
      meta: {
        pool,
        restDays,
        soonWindowDays: soonWindow,
        radiusKm: radiusKm || null,
        donorScope: "state" as const,
        ...(radiusIgnored ? { radiusKmIgnored: true as const } : {}),
      },
    });
  } catch {
    return NextResponse.json({ success: false, message: "Search failed" }, { status: 500 });
  }
}
