import { NextResponse } from "next/server";
import { db } from "../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import { incrementUserDonationCount } from "@/lib/user-donation-metrics";
import { isKnownBloodUnitStatus, UNIT_EXPIRY_WINDOW_MS } from "@/lib/blood-unit-status";
import type { Prisma } from "@prisma/client";

const stockKeyByGroup: Record<string, string> = {
  "A+": "stockAplus",
  "A-": "stockAminus",
  "B+": "stockBplus",
  "B-": "stockBminus",
  "AB+": "stockABplus",
  "AB-": "stockABminus",
  "O+": "stockOplus",
  "O-": "stockOminus",
};

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = params;
    const access = await canOperateBloodBank(user.id, id);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const url = new URL(req.url);
    const status = url.searchParams.get("status");
    const bloodGroup = url.searchParams.get("bloodGroup");
    const bloodBankCampId = url.searchParams.get("bloodBankCampId");
    const expiry = url.searchParams.get("expiry");
    const barcode = url.searchParams.get("barcode")?.trim();
    const pendingTest = url.searchParams.get("pendingTest") === "true";
    const issueable = url.searchParams.get("issueable") === "true";
    const now = new Date();
    const lifecycleStatus = status && isKnownBloodUnitStatus(status) ? status : undefined;
    if (status && !lifecycleStatus) {
      return NextResponse.json({ success: false, message: "Invalid unit status" }, { status: 400 });
    }

    const filters: Prisma.BloodUnitWhereInput[] = [];
    if (bloodBankCampId === "__branch_only") {
      filters.push({ OR: [{ bloodBankCampId: null }, { bloodBankCampId: { isSet: false } }] });
    } else if (bloodBankCampId) {
      filters.push({ bloodBankCampId });
    }
    if (pendingTest) filters.push({ status: { in: ["COLLECTED", "TESTING", "AVAILABLE"] }, testStatus: "PENDING" });
    if (expiry === "expired") filters.push({ expiryDate: { lte: now } });
    if (expiry === "soon") filters.push({ expiryDate: { gt: now, lte: new Date(now.getTime() + UNIT_EXPIRY_WINDOW_MS) } });
    if (expiry === "notExpired") {
      filters.push({ OR: [{ expiryDate: { gt: now } }, { expiryDate: null }, { expiryDate: { isSet: false } }] });
    }
    if (issueable) filters.push({ status: "AVAILABLE", testStatus: "PASSED", expiryDate: { gt: now } });

    const units = await db.bloodUnit.findMany({
      where: {
        bloodBankId: id,
        status: lifecycleStatus,
        bloodGroup: bloodGroup || undefined,
        ...(barcode ? { barcode: { equals: barcode, mode: "insensitive" } } : {}),
        AND: filters,
      },
      orderBy: issueable || expiry === "soon" ? { expiryDate: "asc" } : { createdAt: "desc" },
      take: 200,
      include: {
        updatedByUser: { select: { fullName: true } },
        camp: { select: { id: true, title: true, startAt: true, status: true } },
        bloodRequest: {
          select: {
            id: true,
            patientName: true,
            hospitalAddress: true,
            city: true,
            bloodGroup: true,
            stage: true,
          },
        },
        bloodIssueReceipt: {
          select: {
            id: true,
            receiptNumber: true,
            patientName: true,
            collectorName: true,
            collectorMobile: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: units });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to fetch units" }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = params;
    const access = await canOperateBloodBank(user.id, id);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const bloodGroup = body?.bloodGroup as string;
    if (!bloodGroup || !stockKeyByGroup[bloodGroup]) {
      return NextResponse.json({ success: false, message: "Invalid bloodGroup" }, { status: 400 });
    }

    const donorId = typeof body?.donorId === "string" ? body.donorId.trim() : "";
    if (!donorId) {
      return NextResponse.json(
        {
          success: false,
          message: "Donor is required. Search the registry or save a walk-in profile, then add the unit.",
        },
        { status: 400 }
      );
    }

    const donor = await db.bloodDonors.findFirst({
      where: { id: donorId as any },
      select: { id: true, fullName: true, state: true },
    });
    if (!donor) {
      return NextResponse.json({ success: false, message: "Donor not found." }, { status: 400 });
    }

    const bankGeo = await db.bloodBank.findFirst({
      where: { id: id as any },
      select: { state: true },
    });
    const bankState = (bankGeo?.state || "").trim().toLowerCase();
    const donorState = (donor.state || "").trim().toLowerCase();
    if (bankState && donorState && bankState !== donorState) {
      return NextResponse.json(
        { success: false, message: "Donor must be in the same state as this blood bank branch." },
        { status: 400 }
      );
    }

    const donorName =
      typeof body?.donorName === "string" && body.donorName.trim()
        ? body.donorName.trim()
        : donor.fullName;

    const barcodeRaw = typeof body?.barcode === "string" ? body.barcode.trim() : null;
    const barcode = barcodeRaw ? barcodeRaw : null;
    if (barcode) {
      const existing = await db.bloodUnit.findFirst({ where: { barcode } });
      if (existing) {
        return NextResponse.json({ success: false, message: "Barcode already exists" }, { status: 409 });
      }
    }

    let bloodBankCampId: string | undefined;
    const rawCampId = body?.bloodBankCampId;
    if (rawCampId != null && String(rawCampId).trim() !== "") {
      const campId = String(rawCampId).trim();
      const camp = await db.bloodBankCamp.findFirst({
        where: { id: campId as any, bloodBankId: id as any },
        select: { id: true, status: true },
      });
      if (!camp) {
        return NextResponse.json({ success: false, message: "Camp not found for this branch" }, { status: 400 });
      }
      if (camp.status === "CANCELLED") {
        return NextResponse.json({ success: false, message: "Cannot log units to a cancelled camp" }, { status: 400 });
      }
      bloodBankCampId = camp.id as string;
    }

    if (body?.status != null && body.status !== "COLLECTED") {
      return NextResponse.json({ success: false, message: "New units must start as collected." }, { status: 400 });
    }
    const expiryDate = body?.expiryDate ? new Date(body.expiryDate) : null;
    if (expiryDate && !Number.isFinite(expiryDate.getTime())) {
      return NextResponse.json({ success: false, message: "Invalid expiry date." }, { status: 400 });
    }

    const created = await db.bloodUnit.create({
      data: {
        bloodBankId: id as any,
        donorId: donor.id as any,
        donorName,
        bloodGroup,
        barcode,
        qrPayload: body?.qrPayload ?? null,
        collectedAt: body?.collectedAt ? new Date(body.collectedAt) : new Date(),
        expiryDate,
        status: "COLLECTED",
        testStatus: "PENDING",
        updatedByUserId: user.id,
        testNotes: body?.testNotes ?? null,
        ...(bloodBankCampId ? { bloodBankCampId: bloodBankCampId as any } : {}),
      },
      include: {
        camp: { select: { id: true, title: true, startAt: true, status: true } },
        bloodRequest: {
          select: {
            id: true,
            patientName: true,
            hospitalAddress: true,
            city: true,
            bloodGroup: true,
            stage: true,
          },
        },
        bloodIssueReceipt: {
          select: {
            id: true,
            receiptNumber: true,
            patientName: true,
            collectorName: true,
            collectorMobile: true,
          },
        },
      },
    });

    let donorSynced: { lastDonationDate: string; isAvailable: boolean } | null = null;
    let profileDonationCount: number | null = null;
    if (created.donorId) {
      const y = new Date();
      const ymd = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, "0")}-${String(y.getDate()).padStart(2, "0")}`;
      try {
        const existing = await db.bloodDonors.findFirst({ where: { id: created.donorId as any } });
        if (existing) {
          await db.bloodDonors.update({
            where: { id: existing.id },
            data: {
              lastDonationDate: ymd,
              isAvailable: false,
              availabilityUpdatedAt: new Date(),
            },
          });
          donorSynced = { lastDonationDate: ymd, isAvailable: false };
          const uid = existing.userId;
          if (uid) {
            try {
              profileDonationCount = await incrementUserDonationCount(uid);
            } catch {
              /* donor + unit still valid */
            }
          }
        }
      } catch {
        /* unit row still valid */
      }
    }

    return NextResponse.json({
      success: true,
      data: created,
      meta: { donorSynced, profileDonationCount },
    });
  } catch (err) {
    const code = (err as any)?.code;
    // Prisma unique constraint violation (e.g. duplicate barcode)
    if (code === "P2002") {
      return NextResponse.json({ success: false, message: "Barcode already exists" }, { status: 409 });
    }
    return NextResponse.json({ success: false, message: "Failed to create unit" }, { status: 500 });
  }
}

