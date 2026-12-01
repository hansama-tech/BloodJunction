import { NextResponse } from "next/server";
import { db } from "../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import { UNIT_EXPIRY_WINDOW_MS } from "@/lib/blood-unit-status";
import {
  countAvailableStockByGroup,
  normalizeInventoryMode,
  STOCK_KEY_BY_GROUP,
} from "@/lib/bloodbank-inventory";

const GROUP_LABELS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
const DAY_MS = 24 * 60 * 60 * 1000;
const INDIA_OFFSET_MS = 330 * 60 * 1000;

function indiaDateKey(date: Date) {
  return new Date(date.getTime() + INDIA_OFFSET_MS).toISOString().slice(0, 10);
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
      select: {
        state: true,
        district: true,
        inventoryMode: true,
        lastStockUpdate: true,
        stockAplus: true,
        stockAminus: true,
        stockBplus: true,
        stockBminus: true,
        stockABplus: true,
        stockABminus: true,
        stockOplus: true,
        stockOminus: true,
      },
    });
    if (!bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });

    const inventoryMode = normalizeInventoryMode(bank.inventoryMode);
    const now = new Date();
    const today = new Date(`${indiaDateKey(now)}T00:00:00+05:30`);
    const weekStart = new Date(today.getTime() - 6 * DAY_MS);
    const last30 = new Date(now);
    last30.setDate(now.getDate() - 30);

    const [
      unitsTotal,
      unitsAvailable,
      unitsCollected,
      unitsTesting,
      unitsPendingTest,
      unitsExpiredSoon,
      openRequests,
      claimedRequests,
      fulfilledRequests,
      campsScheduled,
      liveStock,
      recentUnits,
    ] = await Promise.all([
      db.bloodUnit.count({ where: { bloodBankId: id as any } }),
      db.bloodUnit.count({ where: { bloodBankId: id, status: "AVAILABLE", testStatus: "PASSED", expiryDate: { gt: now } } }),
      db.bloodUnit.count({ where: { bloodBankId: id as any, status: "COLLECTED" as any } }),
      db.bloodUnit.count({ where: { bloodBankId: id as any, status: "TESTING" as any } }),
      db.bloodUnit.count({ where: { bloodBankId: id, status: { in: ["COLLECTED", "TESTING", "AVAILABLE"] }, testStatus: "PENDING" } }),
      db.bloodUnit.count({
        where: {
          bloodBankId: id as any,
          status: "AVAILABLE" as any,
          expiryDate: { gt: now, lte: new Date(now.getTime() + UNIT_EXPIRY_WINDOW_MS) },
        },
      }),
      db.bloodRequest.count({ where: { stage: "OPEN", status: "PENDING", district: { equals: bank.district.trim(), mode: "insensitive" }, state: { equals: bank.state.trim(), mode: "insensitive" } } }),
      db.bloodRequest.count({ where: { assignedBloodBankId: id as any, stage: "CLAIMED" as any } }),
      db.bloodRequest.count({ where: { assignedBloodBankId: id as any, stage: "FULFILLED" as any, fulfilledAt: { gte: last30 } } }),
      db.bloodBankCamp.count({ where: { bloodBankId: id as any, status: "SCHEDULED" as any, startAt: { gte: now } } }),
      inventoryMode === "UNITS" ? countAvailableStockByGroup(id) : Promise.resolve(null),
      db.bloodUnit.findMany({ where: {
        bloodBankId: id,
        OR: [{ collectedAt: { gte: weekStart, lte: now } }, { issuedAt: { gte: weekStart, lte: now } }],
      }, select: { collectedAt: true, issuedAt: true } }),
    ]);

    const stockByGroup: Record<string, number> = {};
    for (const label of GROUP_LABELS) {
      const key = STOCK_KEY_BY_GROUP[label];
      if (!key) continue;
      stockByGroup[label] =
        inventoryMode === "UNITS" && liveStock ? (liveStock[key] ?? 0) : Number((bank as Record<string, unknown>)[key] ?? 0);
    }
    const activity = Array.from({ length: 7 }, (_, index) => ({
      date: indiaDateKey(new Date(weekStart.getTime() + index * DAY_MS)), collected: 0, issued: 0,
    }));
    const days = new Map(activity.map((day) => [day.date, day]));
    for (const unit of recentUnits) {
      const collected = days.get(indiaDateKey(unit.collectedAt));
      const issued = unit.issuedAt && days.get(indiaDateKey(unit.issuedAt));
      if (collected && unit.collectedAt <= now) collected.collected++;
      if (issued && unit.issuedAt && unit.issuedAt <= now) issued.issued++;
    }

    return NextResponse.json({
      success: true,
      data: {
        unitsTotal,
        unitsAvailable,
        unitsCollected,
        unitsTesting,
        unitsPendingTest,
        unitsExpiredSoon,
        requestsOpenNearby: openRequests,
        requestsClaimed: claimedRequests,
        requestsFulfilledLast30Days: fulfilledRequests,
        upcomingCamps: campsScheduled,
        inventoryMode,
        lastStockUpdate: bank.lastStockUpdate,
        stockByGroup,
        activity,
      },
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to fetch report" }, { status: 500 });
  }
}

