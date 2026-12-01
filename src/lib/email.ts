import nodemailer from "nodemailer";
import { db } from "../../db/connect";

export interface EmailDonor {
  email: string;
  fullName?: string;
}

export interface BloodRequestData {
  bloodGroup: string;
  city: string;
  hospitalAddress: string;
  bloodQuantity: string;
  needDate: string;
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendPasswordResetEmail(to: string, link: string, minutes: number): Promise<boolean> {
  try {
    await transporter.sendMail({
      from: `"BloodJunction Support" <${process.env.EMAIL_USER}>`,
      to,
      subject: "Reset your BloodJunction password",
      text: `Open this link to reset your password. The link expires in ${minutes} minutes.\n\n${link}\n\nIf you did not request a reset, you can ignore this email.`,
    });
    return true;
  } catch {
    console.error("Could not deliver password reset email");
    return false;
  }
}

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
          <h2 style="color: #111827; margin-top: 0; font-size: 22px;">Emergency in ${escapeHtml(requestData.city)}</h2>
          <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
            Hello,<br><br>
            A patient urgently needs <strong>${requestData.bloodGroup}</strong> blood. Since your registered blood group matches, you could save a life!
          </p>
          <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin-bottom: 25px;">
            <p style="margin: 0 0 10px 0;"><strong>Hospital:</strong> ${escapeHtml(requestData.hospitalAddress)}</p>
            <p style="margin: 0 0 10px 0;"><strong>Quantity:</strong> ${escapeHtml(requestData.bloodQuantity)}</p>
            <p style="margin: 0;"><strong>Need Date:</strong> ${escapeHtml(requestData.needDate)}</p>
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
  } catch (err) {
    console.error("Failed to send broadcast email:", err);
  }
};

function appLoginBaseUrl(): string {
  const domain = process.env.DOMAIN_NAME || "localhost:3000";
  return domain.includes("http") ? domain : `http://${domain}`;
}

/** New app account created at walk-in — email contains temporary login password */
export async function sendWalkInNewAccountEmail(params: {
  to: string;
  donorName: string;
  temporaryPassword: string;
  bankLabel: string;
}): Promise<boolean> {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error("Walk-in invite email: EMAIL_USER / EMAIL_PASS missing");
    return false;
  }
  const loginUrl = `${appLoginBaseUrl()}/login`;
  const html = `
    <div style="font-family: system-ui,sans-serif;background:#f4f4f5;padding:32px;">
      <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:28px;">
        <h1 style="color:#991b1b;font-size:22px;margin:0 0 12px;">Your BloodJunction account</h1>
        <p style="color:#374151;line-height:1.6">${params.bankLabel} has registered your donation profile and opened an account for you.</p>
        <p style="color:#374151;"><strong>Name:</strong> ${escapeHtml(params.donorName)}</p>
        <div style="background:#fef3c7;border-left:4px solid #f59e0b;padding:14px;margin:18px 0;border-radius:4px;">
          <p style="margin:0 0 8px;"><strong>Use these once</strong>, then change your password after login:</p>
          <p style="margin:4px 0;"><strong>Email:</strong> ${escapeHtml(params.to)}</p>
          <p style="margin:4px 0;"><strong>Temporary password:</strong> <code style="background:#fde68a;padding:4px 8px;border-radius:6px;font-size:15px">${escapeHtml(
            params.temporaryPassword
          )}</code></p>
        </div>
        <a href="${loginUrl}" style="display:inline-block;background:#dc2626;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">Log in</a>
        <p style="font-size:12px;color:#6b7280;margin-top:24px;border-top:1px solid #e5e7eb;padding-top:16px;">
          For security, log in soon and choose a new password from your profile. If you didn’t donate, ignore this mail and contact support.
        </p>
      </div>
    </div>`;

  try {
    await transporter.sendMail({
      from: '"BloodJunction" <' + process.env.EMAIL_USER + ">",
      to: params.to,
      subject: "Your account & donor profile — BloodJunction",
      html,
    });
    return true;
  } catch (e) {
    console.error("sendWalkInNewAccountEmail:", e);
    return false;
  }
}

/** Existing user — donor profile linked under their account */
export async function sendWalkInLinkedAccountEmail(params: {
  to: string;
  donorName: string;
  bankLabel: string;
}): Promise<boolean> {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return false;
  const loginUrl = `${appLoginBaseUrl()}/login`;
  const html = `
    <div style="font-family: system-ui,sans-serif;background:#f4f4f5;padding:32px;">
      <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:28px;">
        <h1 style="color:#059669;font-size:20px;margin:0 0 12px;">Donor profile linked</h1>
        <p style="color:#374151;line-height:1.6">${params.bankLabel} added a donor registration to your existing BloodJunction account.</p>
        <p style="color:#374151;"><strong>Name on record:</strong> ${escapeHtml(params.donorName)}</p>
        <a href="${loginUrl}" style="display:inline-block;background:#059669;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold;margin-top:12px;">Open BloodJunction</a>
      </div>
    </div>`;
  try {
    await transporter.sendMail({
      from: '"BloodJunction" <' + process.env.EMAIL_USER + ">",
      to: params.to,
      subject: "Donor profile linked — BloodJunction",
      html,
    });
    return true;
  } catch (e) {
    console.error("sendWalkInLinkedAccountEmail:", e);
    return false;
  }
}

function escapeHtml(s: string): string {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export type BloodBankEmailInfo = {
  id: string;
  organization: string;
  city: string;
  district: string;
  state: string;
  address: string;
  mobileNo: string;
  email?: string | null;
  slug?: string | null;
};

async function adminNotifyRecipients(): Promise<string[]> {
  const setting = await db.systemSetting.findUnique({ where: { key: "ADMIN_NOTIFY_EMAIL" } });
  const raw = setting?.value || process.env.ADMIN_NOTIFY_EMAIL || process.env.EMAIL_USER || "";
  return raw
    .split(",")
    .map((e) => e.trim())
    .filter((e) => e.includes("@"));
}

/** Admin: new blood bank pending approval */
export async function sendBloodBankPendingAdminEmail(
  bank: BloodBankEmailInfo,
  adminUrl: string
): Promise<boolean> {
  const toList = await adminNotifyRecipients();
  if (!toList.length || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn("sendBloodBankPendingAdminEmail: no admin email or SMTP config");
    return false;
  }

  const location = [bank.city, bank.district, bank.state].filter(Boolean).join(", ");
  const html = `
    <div style="font-family:system-ui,sans-serif;background:#f4f4f5;padding:32px;">
      <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:28px;">
        <h1 style="color:#b91c1c;font-size:22px;margin:0 0 12px;">New blood bank — approval needed</h1>
        <p style="color:#374151;line-height:1.6">A new blood bank registration is waiting for review on BloodJunction.</p>
        <div style="background:#fef2f2;border-left:4px solid #dc2626;padding:14px;margin:18px 0;border-radius:4px;">
          <p style="margin:0 0 8px;"><strong>Organization:</strong> ${escapeHtml(bank.organization)}</p>
          <p style="margin:0 0 8px;"><strong>Location:</strong> ${escapeHtml(location)}</p>
          <p style="margin:0 0 8px;"><strong>Address:</strong> ${escapeHtml(bank.address)}</p>
          <p style="margin:0 0 8px;"><strong>Mobile:</strong> ${escapeHtml(bank.mobileNo)}</p>
          ${bank.email ? `<p style="margin:0;"><strong>Email:</strong> ${escapeHtml(bank.email)}</p>` : ""}
        </div>
        <a href="${adminUrl}" style="display:inline-block;background:#dc2626;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">Open admin panel</a>
      </div>
    </div>`;

  try {
    await transporter.sendMail({
      from: '"BloodJunction" <' + process.env.EMAIL_USER + ">",
      to: toList.join(", "),
      subject: `[Action required] New blood bank: ${bank.organization}`,
      html,
    });
    return true;
  } catch (e) {
    console.error("sendBloodBankPendingAdminEmail:", e);
    return false;
  }
}

/** Submitter: application received */
export async function sendBloodBankSubmittedUserEmail(params: {
  to: string;
  fullName?: string;
  organization: string;
}): Promise<boolean> {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !params.to.includes("@")) return false;

  const greeting = params.fullName ? `Hi ${escapeHtml(params.fullName)},` : "Hello,";
  const html = `
    <div style="font-family:system-ui,sans-serif;background:#f4f4f5;padding:32px;">
      <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:28px;">
        <h1 style="color:#b91c1c;font-size:20px;margin:0 0 12px;">Blood bank application received</h1>
        <p style="color:#374151;line-height:1.6">${greeting}</p>
        <p style="color:#374151;line-height:1.6">
          We received your registration for <strong>${escapeHtml(params.organization)}</strong>.
          Our team will review it shortly. You will get another email once it is approved.
        </p>
        <p style="font-size:12px;color:#6b7280;margin-top:24px;border-top:1px solid #e5e7eb;padding-top:16px;">
          Thank you for partnering with BloodJunction.
        </p>
      </div>
    </div>`;

  try {
    await transporter.sendMail({
      from: '"BloodJunction" <' + process.env.EMAIL_USER + ">",
      to: params.to,
      subject: `Blood bank application received — ${params.organization}`,
      html,
    });
    return true;
  } catch (e) {
    console.error("sendBloodBankSubmittedUserEmail:", e);
    return false;
  }
}

/** Blood bank owner: application rejected */
export async function sendBloodBankRejectedEmail(params: {
  to: string;
  fullName?: string;
  organization: string;
}): Promise<boolean> {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !params.to.includes("@")) return false;

  const greeting = params.fullName ? `Hi ${escapeHtml(params.fullName)},` : "Hello,";
  const html = `
    <div style="font-family:system-ui,sans-serif;background:#f4f4f5;padding:32px;">
      <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:28px;">
        <h1 style="color:#b91c1c;font-size:20px;margin:0 0 12px;">Blood bank application update</h1>
        <p style="color:#374151;line-height:1.6">${greeting}</p>
        <p style="color:#374151;line-height:1.6">
          Thank you for applying to list <strong>${escapeHtml(params.organization)}</strong> on BloodJunction.
          After review, we are unable to approve this registration at this time.
        </p>
        <p style="color:#374151;line-height:1.6">
          You may update your details and submit again, or contact support if you believe this was a mistake.
        </p>
        <p style="font-size:12px;color:#6b7280;margin-top:24px;border-top:1px solid #e5e7eb;padding-top:16px;">
          — BloodJunction Team
        </p>
      </div>
    </div>`;

  try {
    await transporter.sendMail({
      from: '"BloodJunction" <' + process.env.EMAIL_USER + ">",
      to: params.to,
      subject: `Update on your blood bank application — ${params.organization}`,
      html,
    });
    return true;
  } catch (e) {
    console.error("sendBloodBankRejectedEmail:", e);
    return false;
  }
}

/** Blood bank owner / contact: approved and live */
export async function sendBloodBankApprovedEmail(params: {
  to: string;
  fullName?: string;
  organization: string;
  publicPageUrl: string;
  panelUrl: string;
}): Promise<boolean> {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !params.to.includes("@")) return false;

  const greeting = params.fullName ? `Hi ${escapeHtml(params.fullName)},` : "Hello,";
  const html = `
    <div style="font-family:system-ui,sans-serif;background:#f4f4f5;padding:32px;">
      <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:28px;">
        <h1 style="color:#059669;font-size:22px;margin:0 0 12px;">Blood bank approved</h1>
        <p style="color:#374151;line-height:1.6">${greeting}</p>
        <p style="color:#374151;line-height:1.6">
          Great news! <strong>${escapeHtml(params.organization)}</strong> is now approved on BloodJunction
          and visible to donors and patients searching for blood banks.
        </p>
        <div style="margin:24px 0;display:flex;flex-direction:column;gap:10px;">
          <a href="${params.publicPageUrl}" style="display:inline-block;background:#059669;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold;text-align:center">View public page</a>
          <a href="${params.panelUrl}" style="display:inline-block;background:#dc2626;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold;text-align:center">Open blood bank panel</a>
        </div>
        <p style="font-size:12px;color:#6b7280;margin-top:24px;border-top:1px solid #e5e7eb;padding-top:16px;">
          You can manage inventory, camps, and donors from the blood bank panel after logging in.
        </p>
      </div>
    </div>`;

  try {
    await transporter.sendMail({
      from: '"BloodJunction" <' + process.env.EMAIL_USER + ">",
      to: params.to,
      subject: `Approved: ${params.organization} is live on BloodJunction`,
      html,
    });
    return true;
  } catch (e) {
    console.error("sendBloodBankApprovedEmail:", e);
    return false;
  }
}

export async function sendCampStaffEmails(opts: {
  variant: "assigned" | "updated";
  recipients: { email: string | null | undefined; fullName: string }[];
  campTitle: string;
  branchLabel: string;
  startAtLabel: string;
  venueLine: string;
  publicUrl: string;
}): Promise<void> {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn("sendCampStaffEmails: EMAIL_USER / EMAIL_PASS missing");
    return;
  }
  const valid = opts.recipients.filter(
    (r): r is { email: string; fullName: string } =>
      typeof r.email === "string" && r.email.includes("@")
  );
  if (!valid.length) return;

  const subject =
    opts.variant === "assigned"
      ? `BloodJunction camp duty — ${opts.campTitle}`
      : `BloodJunction — camp updated: ${opts.campTitle}`;
  const lead =
    opts.variant === "assigned"
      ? "You’ve been assigned to help coordinate this blood donation camp."
      : "This camp’s details were updated (time, place, title, etc.). Please review below.";

  for (const r of valid) {
    const greeting = r.fullName ? `Hi ${escapeHtml(r.fullName)},` : "Hello,";
    const html = `
    <div style="font-family: system-ui,sans-serif;background:#f4f4f5;padding:28px;">
      <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:26px;">
        <h1 style="color:#b91c1c;font-size:20px;margin:0 0 12px;">${opts.variant === "assigned" ? "Camp assignment" : "Camp update"}</h1>
        <p style="color:#374151;line-height:1.6">${greeting}</p>
        <p style="color:#374151;line-height:1.6">${lead}</p>
        <div style="background:#fef2f2;border-left:4px solid #dc2626;padding:14px;margin:18px 0;border-radius:4px;">
          <p style="margin:0 0 6px;"><strong>Camp:</strong> ${escapeHtml(opts.campTitle)}</p>
          <p style="margin:0 0 6px;"><strong>Branch:</strong> ${escapeHtml(opts.branchLabel)}</p>
          <p style="margin:0 0 6px;"><strong>When:</strong> ${escapeHtml(opts.startAtLabel)}</p>
          <p style="margin:0;"><strong>Venue:</strong> ${escapeHtml(opts.venueLine)}</p>
        </div>
        <a href="${opts.publicUrl}" style="display:inline-block;background:#dc2626;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">View public camp page</a>
        <p style="font-size:12px;color:#6b7280;margin-top:22px;border-top:1px solid #e5e7eb;padding-top:14px;">
          You also have an in-app notification on BloodJunction (when logged in).
        </p>
      </div>
    </div>`;

    try {
      await transporter.sendMail({
        from: '"BloodJunction" <' + process.env.EMAIL_USER + ">",
        to: r.email,
        subject,
        html,
      });
    } catch (e) {
      console.error("sendCampStaffEmails:", r.email, e);
    }
  }
}

/** Automated Cron: Donor is eligible to donate again (90 days) */
export async function sendDonationReminderEmail(params: {
  to: string;
  fullName: string;
}): Promise<boolean> {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !params.to.includes("@")) return false;

  const html = `
    <div style="font-family:system-ui,sans-serif;background:#f4f4f5;padding:32px;">
      <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:28px;">
        <h1 style="color:#dc2626;font-size:22px;margin:0 0 12px;">You are eligible to save a life again!</h1>
        <p style="color:#374151;line-height:1.6">Hi ${escapeHtml(params.fullName)},</p>
        <p style="color:#374151;line-height:1.6">
          It has been 3 months since your last blood donation. You are now eligible to donate blood again!
          Your continued support is vital for patients in need.
        </p>
        <div style="margin:24px 0;text-align:center;">
          <a href="${appLoginBaseUrl()}" style="display:inline-block;background:#dc2626;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold;">Find a Blood Bank or Camp</a>
        </div>
        <p style="font-size:12px;color:#6b7280;margin-top:24px;border-top:1px solid #e5e7eb;padding-top:16px;">
          Thank you for being a hero. — BloodJunction Team
        </p>
      </div>
    </div>`;

  try {
    await transporter.sendMail({
      from: '"BloodJunction" <' + process.env.EMAIL_USER + ">",
      to: params.to,
      subject: "You are eligible to donate blood again! ❤️",
      html,
    });
    return true;
  } catch (e) {
    console.error("sendDonationReminderEmail:", e);
    return false;
  }
}
