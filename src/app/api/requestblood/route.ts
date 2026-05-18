import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";
import { sendTelegramAlert } from "@/lib/telegram";
import { sendUrgentBloodRequestEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const patientName = String(raw.patientName ?? "").trim();
    const bloodGroup = String(raw.bloodGroup ?? "").trim();
    const mobileNo = String(raw.mobileNo ?? "").trim();
    const hospitalAddress = String(raw.hospitalAddress ?? "").trim();

    if (!patientName || !bloodGroup || !mobileNo || !hospitalAddress) {
      return NextResponse.json(
        { success: false, message: "patientName, bloodGroup, mobileNo, and hospitalAddress are required" },
        { status: 400 }
      );
    }

    const data = {
      patientName,
      DoctorName: String(raw.DoctorName ?? "").trim(),
      bloodGroup,
      state: typeof raw.state === "string" ? raw.state.trim() : "",
      district: typeof raw.district === "string" ? raw.district.trim() : "",
      city: typeof raw.city === "string" ? raw.city.trim() : "",
      pincode: String(raw.pincode ?? "").trim(),
      hospitalAddress,
      bloodQuantity: String(raw.bloodQuantity ?? "").trim(),
      needDate: String(raw.needDate ?? "").trim(),
      mobileNo,
      priorityType: String(raw.priorityType ?? "").trim(),
      email: raw.email ? String(raw.email).trim() : null,
      message: raw.message ? String(raw.message).trim() : null,
      fullAddress: raw.fullAddress ? String(raw.fullAddress).trim() : null,
      latitude: typeof raw.latitude === "number" ? raw.latitude : null,
      longitude: typeof raw.longitude === "number" ? raw.longitude : null,
      userId: raw.userId ? String(raw.userId) : null,
    };

    const donerData = await db.bloodRequest.create({
      data: { ...data, status: "PENDING", stage: "OPEN" },
    });

    // Send Telegram Alert
    const domain = process.env.DOMAIN_NAME || 'localhost:3000';
    const baseUrl = domain.includes('http') ? domain : `http://${domain}`;
    const requestLink = `${baseUrl}/?requestId=${donerData.id}`;
    
    const telegramMessage = `🚨 <b>URGENT BLOOD REQUEST</b> 🚨\n\n<b>Blood Group:</b> ${data.bloodGroup}\n<b>Patient:</b> ${data.patientName}\n<b>Hospital:</b> ${data.hospitalAddress}, ${data.city}\n<b>Quantity:</b> ${data.bloodQuantity}\n<b>Need Date:</b> ${data.needDate}\n<b>Contact:</b> ${data.mobileNo}\n<b>Priority:</b> ${data.priorityType}\n\n👉 <a href="${requestLink}"><b>Click Here for Details & to Donate</b></a>`;
    sendTelegramAlert(telegramMessage).catch(console.error);

    // Create Notification for the Requester (if userId exists)
    if (data.userId) {
      await db.notification.create({
        data: {
          userId: data.userId,
          title: "Request Submitted Successfully",
          message: `Your request for ${data.bloodGroup} blood has been broadcasted to available donors.`,
          link: `/?requestId=${donerData.id}`
        }
      });
    }

    // BROADCAST LOGIC: Find all AVAILABLE donors with matching blood group
    const matchingDonors = await db.bloodDonors.findMany({
      where: {
        bloodGroup: data.bloodGroup,
        isAvailable: true,
      },
      select: { userId: true, email: true, fullName: true }
    });

    // Send Email Alert
    const donorsToEmail = matchingDonors.filter(
      (d): d is { userId: string | null; fullName: string; email: string } =>
        d.userId !== data.userId && typeof d.email === "string" && d.email.length > 0
    );
    if (donorsToEmail.length > 0) {
      sendUrgentBloodRequestEmail(donorsToEmail, data, requestLink).catch(console.error);
    }

    // Create notifications for all matching donors
    const donorsWithUserId = matchingDonors.filter(d => !!d.userId);
    if (donorsWithUserId.length > 0) {
      const notificationsData = donorsWithUserId
        .filter(d => d.userId !== data.userId) // Don't notify the requester themselves
        .map(d => ({
          userId: d.userId!,
          title: `🆘 Urgent: ${data.bloodGroup} Needed!`,
          message: `${data.patientName} needs ${data.bloodGroup} blood in ${data.city}. Can you help?`,
          link: `/?requestId=${donerData.id}`,
          isRead: false
        }));

      if (notificationsData.length > 0) {
        await db.notification.createMany({
          data: notificationsData
        });
      }
    }

    return NextResponse.json({
      success: true,
      donerData,
      matchCount: matchingDonors.length
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Something Went Wrong!" });
  }
}

export async function GET(req: Request) {
  try {
    const bloodRequestData = await db.bloodRequest.findMany({
      where: { status: "PENDING", stage: "OPEN" }
    })
    return NextResponse.json({ success: true, bloodRequestData })
  } catch (err) {
    return NextResponse.json({ success: false, message: err })
  }
}