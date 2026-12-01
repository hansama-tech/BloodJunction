import { createAuditedSubmission } from "@/lib/admin-activity-server";
import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import {
  bloodBankPublicPath,
  ensureUniqueBloodBankSlug,
  isMongoObjectId,
  normalizeBloodBankSlug,
  suggestBloodBankSlug,
  validateBloodBankSlug,
} from "@/lib/bloodbank-slug";
import { notifyBloodBankApproved, notifyBloodBankSubmitted } from "@/lib/bloodbank-notify";
import { getNewSubmissionStatus } from "@/lib/submission-approval-server";
import { enrichPublicBankList, STOCK_KEY_BY_GROUP } from "@/lib/bloodbank-inventory";
import { publicBloodBankSelect } from "@/lib/public-blood-records";
import { getRadiusSearch, getRegionFilters, latitudeRange, nearLocation, normalizeBloodGroup, phoneLink, publicWebsite, PUBLIC_SEARCH_LIMIT } from "@/lib/public-directory";

async function canViewBloodBank(
  bank: { id: string; status: string; userId: string | null },
  viewerUserId?: string
): Promise<boolean> {
  if (bank.status === "APPROVED") return true;
  if (!viewerUserId) return false;
  if (bank.userId === viewerUserId) return true;
  const access = await canOperateBloodBank(viewerUserId, bank.id, { allowUnapproved: true });
  return access.ok;
}

export async function POST(req: Request) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json().catch(() => null) ?? {};
    const organization = String(data.organization ?? "").trim();
    const state = String(data.state ?? "").trim();
    const district = String(data.district ?? "").trim();
    const city = String(data.city ?? "").trim();
    const pincode = String(data.pincode ?? "").trim();
    const address = String(data.address ?? "").trim();
    const mobileNo = String(data.mobileNo ?? "").trim();
    if (!organization || !state || !district || !city || !pincode || !address || !phoneLink(mobileNo)) {
      return NextResponse.json({ success: false, message: "Complete all required fields" }, { status: 400 });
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

    const status = await getNewSubmissionStatus("bloodBanks");
    const licenseDocUrl = typeof data.licenseDocUrl === "string" ? publicWebsite(data.licenseDocUrl) ?? null : null;
    if (status === "APPROVED" && !licenseDocUrl?.startsWith("https://")) {
      return NextResponse.json({ success: false, message: "Upload a valid license document before publishing." }, { status: 400 });
    }
    const bloodBankData = await createAuditedSubmission("bloodBanks", status, organization, (tx) => tx.bloodBank.create({
      data: {
        organization,
        slug,
        state, district, city, pincode, address, mobileNo,
        altMobileNo: data.altMobileNo ? String(data.altMobileNo).trim() : null,
        email: data.email ? String(data.email).trim() : null,
        website: data.website ? String(data.website).trim() : null,
        serviceTime: data.serviceTime ? String(data.serviceTime).trim() : null,
        image: data.image ? String(data.image).trim() : null,
        licenseDocUrl,
        fullAddress: data.fullAddress ? String(data.fullAddress).trim() : null,
        latitude: typeof data.latitude === "number" ? data.latitude : null,
        longitude: typeof data.longitude === "number" ? data.longitude : null,
        userId: user.id,
        status,
      },
    }));

    if (status === "APPROVED") {
      await Promise.allSettled([
        notifyBloodBankApproved(bloodBankData.id),
        db.notification.create({ data: {
          userId: user.id,
          title: "Blood bank application approved",
          message: bloodBankData.organization + " was approved.",
          link: bloodBankPublicPath(bloodBankData),
        } }),
      ]);
    } else {
      notifyBloodBankSubmitted(bloodBankData, user.id).catch(console.error);
    }

    return NextResponse.json({ success: true, data: bloodBankData });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Could not submit" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const query = new URL(req.url).searchParams;
    const identifier = query.get("bloodbankId")?.trim();
    if (identifier) {
      const bank = await db.bloodBank.findFirst({
        where: isMongoObjectId(identifier) ? { id: identifier } : { slug: identifier.toLowerCase() },
        select: { ...publicBloodBankSelect, userId: true },
      });
      if (!bank) return NextResponse.json({ success: false, message: "Blood bank not found." }, { status: 404 });
      const viewer = getAuthUserFromRequest(req);
      if (!await canViewBloodBank(bank, viewer?.id)) {
        return NextResponse.json({ success: false, message: "This blood bank is not listed publicly." }, { status: 403 });
      }
      const { userId, ...publicBank } = bank;
      const viewerCanOperate = viewer?.id != null && (await canOperateBloodBank(viewer.id, bank.id, { allowUnapproved: true })).ok;
      const [siblings, organization] = bank.organizationId ? await Promise.all([
        db.bloodBank.findMany({
          where: { organizationId: bank.organizationId, id: { not: bank.id }, ...(viewerCanOperate ? {} : { status: "APPROVED" as const }) },
          select: publicBloodBankSelect,
          orderBy: [{ state: "asc" }, { city: "asc" }],
        }),
        db.bloodBankOrganization.findUnique({ where: { id: bank.organizationId }, select: { id: true, name: true } }),
      ]) : [[], null] as const;
      const [data, linked] = await Promise.all([enrichPublicBankList([publicBank]), enrichPublicBankList([...siblings])]);
      return NextResponse.json({ success: true, data, siblings: linked, organization }, {
        headers: { "Cache-Control": "private, no-store" },
      });
    }

    const radius = getRadiusSearch(query);
    if (radius === false) return NextResponse.json({ success: false, message: "Choose a valid search distance." }, { status: 400 });
    const rawGroup = query.get("bloodGroup");
    const group = normalizeBloodGroup(rawGroup);
    if (rawGroup && !group) return NextResponse.json({ success: false, message: "Choose a valid blood group." }, { status: 400 });
    const where = { status: "APPROVED" as const, ...(radius ? { latitude: latitudeRange(radius) } : getRegionFilters(query)) };
    const candidates = await db.bloodBank.findMany({
      where, select: publicBloodBankSelect, orderBy: [{ organization: "asc" }, { id: "asc" }],
      ...(!radius && !group && { take: PUBLIC_SEARCH_LIMIT + 1 }),
    });
    const rows = radius ? nearLocation(candidates, radius) : candidates;
    const stockKey = group ? STOCK_KEY_BY_GROUP[group] : undefined;
    const checked = await enrichPublicBankList(stockKey ? rows : rows.slice(0, PUBLIC_SEARCH_LIMIT + 1));
    const matching = stockKey ? checked.filter((bank) => (bank.effectiveStock[stockKey] ?? 0) > 0) : checked;
    return NextResponse.json(
      { success: true, data: matching.slice(0, PUBLIC_SEARCH_LIMIT), hasMore: matching.length > PUBLIC_SEARCH_LIMIT },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json({ success: false, message: "Could not load blood banks." }, { status: 500 });
  }
}
