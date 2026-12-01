import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";
import { sendTelegramAlert } from "@/lib/telegram";
import { sendUrgentBloodRequestEmail } from "@/lib/email";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { publicBloodRequestSelect } from "@/lib/public-blood-records";
import { indiaToday, isCalendarDate, phoneLink } from "@/lib/public-directory";
import { parseUnitsFromBloodQuantity } from "@/lib/blood-request-quantity";

export const dynamic = "force-dynamic";

const BLOOD_GROUPS = new Set(["A-", "A+", "AB-", "AB+", "B-", "B+", "O-", "O+"]);

export async function POST(req: Request) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const raw = await req.json();
    const patientName = String(raw.patientName ?? "").trim();
    const bloodGroup = String(raw.bloodGroup ?? "").trim();
    const mobileNo = String(raw.mobileNo ?? "").trim();
    const hospitalAddress = String(raw.hospitalAddress ?? "").trim();
    const state = typeof raw.state === "string" ? raw.state.trim() : "";
    const district = typeof raw.district === "string" ? raw.district.trim() : "";
    const city = typeof raw.city === "string" ? raw.city.trim() : "";
    const bloodQuantity = typeof raw.bloodQuantity === "string" ? raw.bloodQuantity.trim() : "";
    const units = parseUnitsFromBloodQuantity(bloodQuantity);
    const needDate = typeof raw.needDate === "string" ? raw.needDate.trim() : "";

    if (!patientName || !BLOOD_GROUPS.has(bloodGroup) || !phoneLink(mobileNo) || !hospitalAddress || !state || !district || !city ||
        units === null || units > 100 || !isCalendarDate(needDate) || needDate < indiaToday()) {
      return NextResponse.json(
        { success: false, message: "Enter the patient, a valid blood group, contact number, hospital, location, number of units and needed date." },
        { status: 400 }
      );
    }

    const data = {
      patientName,
      DoctorName: String(raw.DoctorName ?? "").trim(),
      bloodGroup,
      state,
      district,
      city,
      pincode: String(raw.pincode ?? "").trim(),
      hospitalAddress,
      bloodQuantity,
      needDate,
      mobileNo,
      priorityType: String(raw.priorityType ?? "").trim(),
      email: raw.email ? String(raw.email).trim() : null,
      message: raw.message ? String(raw.message).trim() : null,
      fullAddress: raw.fullAddress ? String(raw.fullAddress).trim() : null,
      latitude: typeof raw.latitude === "number" ? raw.latitude : null,
      longitude: typeof raw.longitude === "number" ? raw.longitude : null,
      userId: user.id,
    };

    // Match the city within its district and state to disambiguate common city names.
    const matchingDonors = await db.bloodDonors.findMany({
      where: {
        bloodGroup: data.bloodGroup,
        isAvailable: true,
        state: { equals: state, mode: "insensitive" },
        district: { equals: district, mode: "insensitive" },
        city: { equals: city, mode: "insensitive" },
      },
      select: { userId: true, email: true, smsAlert: true }
    });
    const recipientIds = new Set<string>();
    const recipientEmails = new Set<string>();
    for (const donor of matchingDonors) {
      if (donor.userId === user.id || donor.smsAlert?.toLowerCase() === "no") continue;
      if (donor.userId) recipientIds.add(donor.userId);
      const email = donor.email?.trim().toLowerCase();
      if (email && email !== user.email?.trim().toLowerCase()) recipientEmails.add(email);
    }

    const donerData = await db.$transaction(async (tx) => {
      const request = await tx.bloodRequest.create({ data: { ...data, status: "PENDING", stage: "OPEN" } });
      const link = `/?requestId=${request.id}`;
      await tx.notification.createMany({
        data: [
          {
            userId: user.id,
            title: "Blood request published",
            message: `Your request for ${bloodGroup} blood in ${city} has been published.`,
            link,
          },
          ...Array.from(recipientIds, (userId) => ({
            userId,
            title: `🆘 ${bloodGroup} blood needed`,
            message: `A patient in ${city} needs ${bloodGroup} blood. Can you help?`,
            link,
          })),
        ],
      });
      return request;
    });

    const domain = process.env.DOMAIN_NAME || "localhost:3000";
    const baseUrl = domain.includes("://") ? domain : `http://${domain}`;
    const requestLink = `${baseUrl.replace(/\/$/, "")}/?requestId=${donerData.id}`;
    const safeCity = city.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const telegramMessage = `<b>Blood request in ${safeCity}</b>\nBlood group: ${bloodGroup}\n\n<a href="${requestLink}">View request and contact details</a>`;
    const emailRecipients = Array.from(recipientEmails, (email) => ({ email }));
    if (data.priorityType === "Urgent") {
      await Promise.allSettled([
        sendTelegramAlert(telegramMessage),
        sendUrgentBloodRequestEmail(emailRecipients, data, requestLink),
      ]);
    }

    return NextResponse.json({
      success: true,
      donerData,
      matchCount: matchingDonors.filter((donor) => donor.userId !== user.id).length,
    });
  } catch (err) {
    console.error("Could not submit blood request:", err);
    return NextResponse.json({ success: false, message: "Could not submit the blood request." }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const id = new URL(req.url).searchParams.get("id");
    if (id && !/^[a-f0-9]{24}$/i.test(id)) return NextResponse.json({ success: false, message: "Request not found." }, { status: 404 });
    const bloodRequestData = await db.bloodRequest.findMany({
      where: { status: "PENDING", stage: "OPEN", ...(id && { id }) },
      select: publicBloodRequestSelect,
      orderBy: { createdAt: "desc" },
      take: id ? 1 : 30,
    });
    if (id && bloodRequestData.length === 0) return NextResponse.json({ success: false, message: "This request is no longer open." }, { status: 404 });
    return NextResponse.json({ success: true, bloodRequestData });
  } catch {
    return NextResponse.json({ success: false, message: "Could not load blood requests." }, { status: 500 });
  }
}
