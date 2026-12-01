import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const transaction = await Promise.all([
      db.blogBlock.count(),
      db.blogBlock.count({ where: { status: "APPROVED" } }),
      db.blogBlock.count({ where: { status: "PENDING" } }),
      db.blogBlock.count({ where: { status: "REJECTED" } }),
      db.eventBlock.count(),
      db.eventBlock.count({ where: { status: "APPROVED" } }),
      db.eventBlock.count({ where: { status: "PENDING" } }),
      db.eventBlock.count({ where: { status: "REJECTED" } }),
      db.newsBlock.count(),
      db.newsBlock.count({ where: { status: "APPROVED" } }),
      db.newsBlock.count({ where: { status: "PENDING" } }),
      db.newsBlock.count({ where: { status: "REJECTED" } }),
      db.bloodBank.count(),
      db.bloodBank.count({ where: { status: "APPROVED" } }),
      db.bloodBank.count({ where: { status: "PENDING" } }),
      db.bloodBank.count({ where: { status: "REJECTED" } }),
      db.bloodDonors.count(),
      db.bloodRequest.count(),
      db.user.count(),
      db.bloodDonors.count({ where: { bloodGroup: "A-", isAvailable: true } }),
      db.bloodDonors.count({ where: { bloodGroup: "A+", isAvailable: true } }),
      db.bloodDonors.count({ where: { bloodGroup: "AB-", isAvailable: true } }),
      db.bloodDonors.count({ where: { bloodGroup: "AB+", isAvailable: true } }),
      db.bloodDonors.count({ where: { bloodGroup: "B-", isAvailable: true } }),
      db.bloodDonors.count({ where: { bloodGroup: "B+", isAvailable: true } }),
      db.bloodDonors.count({ where: { bloodGroup: "O-", isAvailable: true } }),
      db.bloodDonors.count({ where: { bloodGroup: "O+", isAvailable: true } }),
    ]);

    const totalBlogs = transaction[0];
    const totalApproveBlogs = transaction[1];
    const totalPendingBlogs = transaction[2];
    const totalRejectedBlogs = transaction[3];
    const totalEvent = transaction[4];
    const totalApproveEvent = transaction[5];
    const totalPendingEvent = transaction[6];
    const totalRejectedEvent = transaction[7];
    const totalNews = transaction[8];
    const totalApproveNews = transaction[9];
    const totalPendingNews = transaction[10];
    const totalRejectedNews = transaction[11];
    const totalBloodBank = transaction[12];
    const totalApproveBloodBank = transaction[13];
    const totalPendingBloodBank = transaction[14];
    const totalRejectedBloodBank = transaction[15];
    const totalBloodDonors = transaction[16];
    const totalBloodRequest = transaction[17];
    const totalUser = transaction[18];
    const bloodGroupAN = transaction[19];
    const bloodGroupAP = transaction[20];
    const bloodGroupABN = transaction[21];
    const bloodGroupABP = transaction[22];
    const bloodGroupBN = transaction[23];
    const bloodGroupBP = transaction[24];
    const bloodGroupON = transaction[25];
    const bloodGroupOP = transaction[26];

    return NextResponse.json({
      success: true,
      data: {
        totalBlogs,
        totalApproveBlogs,
        totalPendingBlogs,
        totalRejectedBlogs,
        totalEvent,
        totalApproveEvent,
        totalPendingEvent,
        totalRejectedEvent,
        totalNews,
        totalApproveNews,
        totalPendingNews,
        totalRejectedNews,
        totalBloodBank,
        totalApproveBloodBank,
        totalPendingBloodBank,
        totalRejectedBloodBank,
        totalBloodDonors,
        totalBloodRequest,
        totalUser,
        bloodGroupAP,
        bloodGroupAN,
        bloodGroupBP,
        bloodGroupBN,
        bloodGroupOP,
        bloodGroupON,
        bloodGroupABP,
        bloodGroupABN,
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, data: null }, { status: 400 });
  }
}
