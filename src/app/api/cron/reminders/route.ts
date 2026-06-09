import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { sendDonationReminderEmail } from "@/lib/email";
import { format, subDays, parseISO, differenceInDays } from "date-fns";

const prisma = new PrismaClient();

export async function GET(request: Request) {
  // To protect this route from arbitrary calls, check an authorization header
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET || 'bloodjunction_cron_secret'}`) {
    // Return 401 Unauthorized if the secret doesn't match
    // In Vercel, you set CRON_SECRET in env variables.
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    // We want donors who have donated exactly 90 days ago.
    // However, since lastDonationDate is a String, we might have different formats.
    // If it is consistently YYYY-MM-DD, we can just find exactly that string.
    const targetDate = subDays(new Date(), 90);
    const targetDateStr = format(targetDate, "yyyy-MM-dd");

    // Let's fetch all donors who have a lastDonationDate.
    // For large databases, a proper DateTime field is better.
    const donors = await prisma.bloodDonors.findMany({
      where: {
        lastDonationDate: {
          not: null,
        },
      },
    });

    let emailsSent = 0;

    for (const donor of donors) {
      if (!donor.email || !donor.lastDonationDate) continue;

      try {
        // Try to parse the date. Assuming YYYY-MM-DD or standard parseable string.
        const donationDate = new Date(donor.lastDonationDate);
        if (isNaN(donationDate.getTime())) continue;

        const daysSinceDonation = differenceInDays(new Date(), donationDate);
        
        // If it's been exactly 90 days, we send the reminder.
        // Or if it's 90, 180, 270...
        if (daysSinceDonation === 90) {
          const sent = await sendDonationReminderEmail({
            to: donor.email,
            fullName: donor.fullName,
          });
          if (sent) emailsSent++;
        }
      } catch (err) {
        console.error("Error processing donor reminder", donor.id, err);
      }
    }

    return NextResponse.json({
      success: true,
      message: `Checked ${donors.length} donors. Sent ${emailsSent} reminder emails.`,
    });
  } catch (error) {
    console.error("Cron Reminder Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
