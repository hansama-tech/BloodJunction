import nodemailer from "nodemailer";

export interface EmailDonor {
  email: string;
  fullName?: string;
}

export interface BloodRequestData {
  patientName: string;
  bloodGroup: string;
  city: string;
  hospitalAddress: string;
  bloodQuantity: string;
  needDate: string;
  mobileNo: string;
  priorityType: string;
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendUrgentBloodRequestEmail = async (
  donors: EmailDonor[],
  requestData: BloodRequestData,
  requestLink: string
) => {
  if (!donors || donors.length === 0) return;

  const subject = `🆘 URGENT: ${requestData.bloodGroup} Blood Needed in ${requestData.city}`;

  const htmlTemplate = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f9fafb; padding: 40px 20px;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
        <div style="background-color: #ef4444; padding: 30px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: bold; letter-spacing: 1px;">🚨 Urgent Blood Request</h1>
        </div>
        <div style="padding: 40px 30px;">
          <h2 style="color: #111827; margin-top: 0; font-size: 22px;">Emergency in ${requestData.city}</h2>
          <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
            Hello,<br><br>
            A patient urgently needs <strong>${requestData.bloodGroup}</strong> blood. Since your registered blood group matches, you could save a life!
          </p>
          <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin-bottom: 25px;">
            <p style="margin: 0 0 10px 0;"><strong>Patient:</strong> ${requestData.patientName}</p>
            <p style="margin: 0 0 10px 0;"><strong>Hospital:</strong> ${requestData.hospitalAddress}</p>
            <p style="margin: 0 0 10px 0;"><strong>Quantity:</strong> ${requestData.bloodQuantity}</p>
            <p style="margin: 0 0 10px 0;"><strong>Need Date:</strong> ${requestData.needDate}</p>
            <p style="margin: 0;"><strong>Contact:</strong> ${requestData.mobileNo}</p>
          </div>
          <div style="text-align: center; margin: 35px 0;">
            <a href="${requestLink}" style="background-color: #ef4444; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 16px; font-weight: bold; display: inline-block;">View Details & Donate</a>
          </div>
          <p style="color: #6b7280; font-size: 14px; margin-top: 40px; border-top: 1px solid #e5e7eb; padding-top: 20px;">
            Thank you for being a part of BloodJunction. Your timely help is invaluable.
          </p>
        </div>
      </div>
      <div style="text-align: center; margin-top: 20px; color: #9ca3af; font-size: 12px;">
        &copy; ${new Date().getFullYear()} BloodJunction. All rights reserved.
      </div>
    </div>
  `;

  try {
    const bccList = donors.filter(d => d.email).map(d => d.email).join(', ');
    
    if (!bccList) return; // No valid emails

    const mailOptions = {
      from: '"BloodJunction Alerts" <' + process.env.EMAIL_USER + '>',
      bcc: bccList, // Use BCC for privacy
      subject: subject,
      html: htmlTemplate,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Successfully sent urgent blood request email to ${donors.length} donors.`);
  } catch (err) {
    console.error("Failed to send broadcast email:", err);
  }
};
