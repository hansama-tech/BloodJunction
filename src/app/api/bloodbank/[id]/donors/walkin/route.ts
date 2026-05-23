import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { db } from "../../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import { DEFAULT_WHOLE_BLOOD_REST_DAYS, enrichDonorRow } from "@/lib/donor-eligibility";
import { sendWalkInLinkedAccountEmail, sendWalkInNewAccountEmail } from "@/lib/email";

const GROUPS = new Set(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]);

function tempPasswordPlain(): string {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const b = randomBytes(16);
  let out = "";
  for (let i = 0; i < 14; i++) out += chars[b[i] % chars.length]!;
  return out;
}

function simpleEmailLooksValid(e: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}

function trimStr(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function parseCoord(v: unknown): number | undefined {
  if (v == null || v === "") return undefined;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : undefined;
}

type WalkInMailPayload =
  | { kind: "new"; to: string; pwd: string }
  | { kind: "link"; to: string };

type WalkInTx = Parameters<Parameters<typeof db.$transaction>[0]>[0];

async function resolveWalkInAccountLink(
  tx: WalkInTx,
  input: {
    emailNormalized: string | null;
    rawEmail: string;
    fullName: string;
    bloodGroup: string;
    existingDonorUserId: string | null;
  }
): Promise<{ userId: string | null; meta: Record<string, unknown>; mail: WalkInMailPayload | null }> {
  const { emailNormalized, rawEmail, fullName, bloodGroup, existingDonorUserId } = input;

  if (!emailNormalized) {
    return { userId: existingDonorUserId, meta: { noAppAccount: true as const }, mail: null };
  }

  const uniqEmails: { email: string }[] = [];
  for (const e of [emailNormalized, rawEmail]) {
    if (e && !uniqEmails.some((x) => x.email === e)) uniqEmails.push({ email: e });
  }

  const existingUser = uniqEmails.length
    ? await tx.user.findFirst({
        where: { OR: uniqEmails },
      })
    : null;

  /** Staff-entered email wins: re-link donor to that login (blood bank panel is trusted). */
  if (existingUser && existingDonorUserId && existingDonorUserId !== existingUser.id) {
    await tx.user.update({
      where: { id: existingUser.id },
      data: {
        ...(existingUser.fullName?.trim() ? {} : { fullName }),
        ...(!existingUser.bloodType || existingUser.bloodType.trim() === "" ? { bloodType: bloodGroup } : {}),
      },
    });
    return {
      userId: existingUser.id,
      meta: {
        accountLinked: true as const,
        accountCreated: false as const,
        accountRelinked: true as const,
      },
      mail: { kind: "link", to: existingUser.email },
    };
  }

  if (existingUser) {
    await tx.user.update({
      where: { id: existingUser.id },
      data: {
        ...(existingUser.fullName?.trim() ? {} : { fullName }),
        ...(!existingUser.bloodType || existingUser.bloodType.trim() === "" ? { bloodType: bloodGroup } : {}),
      },
    });
    return {
      userId: existingUser.id,
      meta: { accountLinked: true as const, accountCreated: false as const },
      mail: { kind: "link", to: existingUser.email },
    };
  }

  const plain = tempPasswordPlain();
  const salt = await bcrypt.genSalt(10);
  const hashed = await bcrypt.hash(plain, salt);

  const newUser = await tx.user.create({
    data: {
      fullName,
      email: emailNormalized,
      password: hashed,
      bloodType: bloodGroup,
      badges: [],
      donationCount: 0,
      userName: null,
    },
  });

  return {
    userId: newUser.id,
    meta: { accountLinked: false as const, accountCreated: true as const },
    mail: { kind: "new", to: emailNormalized, pwd: plain },
  };
}

async function sendWalkInMail(
  mailJob: WalkInMailPayload | null,
  fullName: string,
  bankLabel: string
): Promise<boolean> {
  if (!mailJob) return false;
  if (mailJob.kind === "new") {
    return sendWalkInNewAccountEmail({
      to: mailJob.to,
      donorName: fullName,
      temporaryPassword: mailJob.pwd,
      bankLabel,
    });
  }
  return sendWalkInLinkedAccountEmail({
    to: mailJob.to,
    donorName: fullName,
    bankLabel,
  });
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const auth = getAuthUserFromRequest(req);
    if (!auth) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id: bankId } = params;
    const access = await canOperateBloodBank(auth.id, bankId);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const bank = await db.bloodBank.findFirst({
      where: { id: bankId },
      select: {
        organization: true,
        state: true,
        district: true,
        city: true,
        pincode: true,
        latitude: true,
        longitude: true,
      },
    });
    if (!bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });

    const body = await req.json();
    const fullName = typeof body?.fullName === "string" ? body.fullName.trim() : "";
    const mobileNo = typeof body?.mobileNo === "string" ? body.mobileNo.trim() : "";
    const bloodGroup = typeof body?.bloodGroup === "string" ? body.bloodGroup.trim() : "";
    const gender = typeof body?.gender === "string" ? body.gender.trim() : "";
    const birthDate = typeof body?.birthDate === "string" ? body.birthDate.trim() : "";
    const weight = typeof body?.weight === "string" ? body.weight.trim() : "";
    const clientState = trimStr(body?.state);
    const clientDistrict = trimStr(body?.district);
    const village = trimStr(body?.village);
    const city = trimStr(body?.city);
    const pincode = trimStr(body?.pincode);
    const rawEmail =
      typeof body?.email === "string" ? body.email.trim() : "";
    const emailNormalized = rawEmail ? rawEmail.toLowerCase() : null;
    const fullAddress =
      typeof body?.fullAddress === "string" && body.fullAddress.trim() ? body.fullAddress.trim() : null;
    const smsAlert = body?.smsAlert === "YES" ? "YES" : "NO";

    const missingWalkin: string[] = [];
    if (!fullName) missingWalkin.push("full name");
    if (!mobileNo) missingWalkin.push("mobile number");
    if (!bloodGroup) missingWalkin.push("blood group");
    if (!gender) missingWalkin.push("gender");
    if (!birthDate) missingWalkin.push("birth date");
    if (!weight) missingWalkin.push("weight");
    if (missingWalkin.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            missingWalkin.length === 1
              ? `Please enter ${missingWalkin[0]}.`
              : `Missing: ${missingWalkin.join(", ")}.`,
        },
        { status: 400 }
      );
    }
    if (!GROUPS.has(bloodGroup)) {
      return NextResponse.json({ success: false, message: "Invalid bloodGroup" }, { status: 400 });
    }
    if (rawEmail && !simpleEmailLooksValid(emailNormalized || rawEmail)) {
      return NextResponse.json({ success: false, message: "Invalid email format." }, { status: 400 });
    }

    const bState = (bank.state || "").trim();
    const bDist = (bank.district || "").trim();
    const donorState = clientState || bState;
    const donorDistrict = clientDistrict || bDist;
    if (!donorState || !donorDistrict) {
      return NextResponse.json(
        { success: false, message: "Donor state and district are required — use location search or branch defaults." },
        { status: 400 }
      );
    }
    if (donorState !== bState) {
      return NextResponse.json(
        {
          success: false,
          message: "Donor must stay within this branch's state. Search another area in the same state, or edit the lookup result.",
        },
        { status: 400 }
      );
    }
    const cityFinal = city || (bank.city || "").trim() || "—";
    const pinFinal = pincode || (bank.pincode || "").trim() || "000000";
    const villageFinal = village || cityFinal || "Walk-in";
    const donorLat = parseCoord(body?.latitude);
    const donorLng = parseCoord(body?.longitude);
    const bankLabel =
      `${(bank.organization || "Blood bank").trim()} (${[bank.city, bank.district].filter(Boolean).join(", ")})`.trim();

    const restDays =
      Number.isFinite(Number(process.env.DONOR_REST_DAYS)) && Number(process.env.DONOR_REST_DAYS) > 0
        ? Math.min(400, Math.floor(Number(process.env.DONOR_REST_DAYS)))
        : DEFAULT_WHOLE_BLOOD_REST_DAYS;

    const dup = await db.bloodDonors.findFirst({
      where: {
        district: donorDistrict,
        state: donorState,
        mobileNo,
      },
      select: { id: true, fullName: true },
    });
    /** Same mobile+district+state already on file — link bag + optional email→User link (do not create duplicate donor). */
    if (dup) {
      let metaDupe: Record<string, unknown> = {
        restDays,
        source: "walk_in_bank_panel" as const,
        duplicateMobileResolved: true as const,
        matchedFullName: dup.fullName,
      };
      let mailJob: WalkInMailPayload | null = null;

      if (emailNormalized) {
        const linkTx = await db.$transaction(async (tx) => {
          const dupeRow = await tx.bloodDonors.findFirst({
            where: { id: dup.id as any },
            select: { userId: true },
          });
          const link = await resolveWalkInAccountLink(tx, {
            emailNormalized,
            rawEmail,
            fullName,
            bloodGroup,
            existingDonorUserId: dupeRow?.userId ? String(dupeRow.userId) : null,
          });

          if (link.userId && !link.meta.accountLinkSkipped) {
            await tx.bloodDonors.update({
              where: { id: dup.id as any },
              data: {
                userId: link.userId as any,
                email: emailNormalized,
              },
            });
          }

          return link;
        });

        metaDupe = { ...metaDupe, ...linkTx.meta };
        mailJob = linkTx.mail;
        const welcomeEmailSent = await sendWalkInMail(mailJob, fullName, bankLabel);
        if (mailJob) metaDupe = { ...metaDupe, welcomeEmailSent };
      } else {
        metaDupe = { ...metaDupe, noAppAccount: true as const };
      }

      const fullDupe = await db.bloodDonors.findFirst({
        where: { id: dup.id as any },
        include: { User: { select: { userName: true, email: true } } },
      });
      if (!fullDupe) {
        return NextResponse.json({ success: false, message: "Existing donor record missing." }, { status: 500 });
      }
      const enrichedDupe = enrichDonorRow(fullDupe, restDays);
      const registryUserNameDupe = enrichedDupe.User?.userName ?? null;
      const { User: _uDupe, ...rowDupe } = enrichedDupe as typeof enrichedDupe & {
        User?: { userName: string | null; email: string | null };
      };

      return NextResponse.json({
        success: true,
        data: {
          ...rowDupe,
          registryUserName: registryUserNameDupe,
          registryEmail: enrichedDupe.User?.email ?? rowDupe.email ?? null,
        },
        meta: metaDupe,
      });
    }

    const now = new Date();

    const txResult = await db.$transaction(async (tx) => {
      const donorEmail: string | null = emailNormalized || (rawEmail || null);
      const link = await resolveWalkInAccountLink(tx, {
        emailNormalized,
        rawEmail,
        fullName,
        bloodGroup,
        existingDonorUserId: null,
      });
      const userIdOut = link.userId;
      const metaSnap = link.meta;
      const mailAfter = link.mail;

      const created = await tx.bloodDonors.create({
        data: {
          fullName,
          mobileNo,
          bloodGroup,
          gender,
          birthDate,
          weight,
          state: donorState,
          district: donorDistrict,
          city: cityFinal,
          pincode: pinFinal,
          village: villageFinal,
          fullAddress,
          email: donorEmail,
          userId: userIdOut,
          smsAlert,
          latitude: donorLat ?? bank.latitude ?? null,
          longitude: donorLng ?? bank.longitude ?? null,
          lastDonationDate: null,
          isAvailable: true,
          availabilityUpdatedAt: now,
        },
      });

      return { donorId: created.id, metaSnap, mailReady: mailAfter };
    });

    const createdId = txResult.donorId;
    let metaOut = txResult.metaSnap;
    const mailJob = txResult.mailReady;

    if (!createdId) {
      return NextResponse.json({ success: false, message: "Walk-in save failed unexpectedly." }, { status: 500 });
    }

    const welcomeEmailSent = await sendWalkInMail(mailJob, fullName, bankLabel);
    if (mailJob) metaOut = { ...metaOut, welcomeEmailSent };

    const full = await db.bloodDonors.findFirst({
      where: { id: createdId as any },
      include: { User: { select: { userName: true, email: true } } },
    });
    if (!full) return NextResponse.json({ success: false, message: "Donor vanished after save" }, { status: 500 });

    const enriched = enrichDonorRow(full, restDays);
    const registryUserName = enriched.User?.userName ?? null;
    const { User: _rm, ...row } = enriched as typeof enriched & { User?: { userName: string | null; email: string | null } };

    return NextResponse.json({
      success: true,
      data: {
        ...row,
        registryUserName,
        registryEmail: enriched.User?.email ?? row.email ?? null,
      },
      meta: {
        restDays,
        source: "walk_in_bank_panel" as const,
        ...metaOut,
      },
    });
  } catch (err) {
    console.error("walk-in donor POST failed:", err);
    const msg = err instanceof Error ? err.message : "Failed to register walk-in donor";
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
