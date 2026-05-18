import { NextResponse } from "next/server";
import { incrementUserDonationCount } from "@/lib/user-donation-metrics";

export async function POST(req: Request) {
  try {
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ success: false, message: "User ID is required" });
    }

    const newCount = await incrementUserDonationCount(userId);
    if (newCount == null) {
      return NextResponse.json({ success: false, message: "User not found" });
    }

    return NextResponse.json({ 
      success: true, 
      donationCount: newCount,
      message: "Donation logged successfully! Keep saving lives." 
    });
  } catch (err) {
    console.error("Donation Logging Error:", err);
    return NextResponse.json({ success: false, message: "Failed to log donation" });
  }
}
