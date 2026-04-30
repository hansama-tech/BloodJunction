import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";
import { sendTelegramAlert } from "@/lib/telegram";
import { sendUrgentBloodRequestEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const donerData = await db.bloodRequest.create({
      data: { ...data, status: "PENDING" }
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

    // BROADCAST LOGIC: Find all users with matching blood type
    // We notify users who have set their blood type in their profile
    const matchingUsers = await db.user.findMany({
      where: {
        bloodType: data.bloodGroup,
        // Optional: you can filter by city too if you want to be local
        // city: data.city 
      },
      select: { id: true, email: true, fullName: true }
    });

    // Send Email Alert
    const donorsToEmail = matchingUsers.filter(user => user.id !== data.userId && user.email);
    if (donorsToEmail.length > 0) {
      sendUrgentBloodRequestEmail(donorsToEmail, data, requestLink).catch(console.error);
    }

    // Create notifications for all matching donors
    if (matchingUsers.length > 0) {
      const notificationsData = matchingUsers
        .filter(user => user.id !== data.userId) // Don't notify the requester themselves
        .map(user => ({
          userId: user.id,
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
      matchCount: matchingUsers.length
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Something Went Wrong!" });
  }
}

export async function GET(req: Request) {
  try {
    const bloodRequestData = await db.bloodRequest.findMany({
      where: { status: "PENDING" }
    })
    return NextResponse.json({ success: true, bloodRequestData })
  } catch (err) {
    return NextResponse.json({ success: false, message: err })
  }
}