import { db } from "../../db/connect";
import { bloodBankPublicPath } from "@/lib/bloodbank-slug";
import {
  sendBloodBankApprovedEmail,
  sendBloodBankPendingAdminEmail,
  sendBloodBankRejectedEmail,
  sendBloodBankSubmittedUserEmail,
  type BloodBankEmailInfo,
} from "@/lib/email";
import { sendTelegramAlert } from "@/lib/telegram";

function appBaseUrl(): string {
  const domain = process.env.DOMAIN_NAME || "localhost:3000";
  return domain.includes("http") ? domain.replace(/\/$/, "") : `http://${domain}`;
}

function toEmailInfo(bank: {
  id: string;
  organization: string;
  city: string;
  district: string;
  state: string;
  address: string;
  mobileNo: string;
  email?: string | null;
  slug?: string | null;
}): BloodBankEmailInfo {
  return {
    id: bank.id,
    organization: bank.organization,
    city: bank.city,
    district: bank.district,
    state: bank.state,
    address: bank.address,
    mobileNo: bank.mobileNo,
    email: bank.email,
    slug: bank.slug,
  };
}

/** After new blood bank registration (PENDING). */
export async function notifyBloodBankSubmitted(
  bank: Parameters<typeof toEmailInfo>[0],
  submitterUserId: string
): Promise<void> {
  const base = appBaseUrl();
  const adminUrl = `${base}/admin`;
  const info = toEmailInfo(bank);

  sendBloodBankPendingAdminEmail(info, adminUrl).catch(console.error);

  const location = [bank.city, bank.district, bank.state].filter(Boolean).join(", ");
  const telegramMessage = `🏥 <b>NEW BLOOD BANK — APPROVAL NEEDED</b>\n\n<b>Name:</b> ${bank.organization}\n<b>Location:</b> ${location}\n<b>Mobile:</b> ${bank.mobileNo}\n${bank.email ? `<b>Email:</b> ${bank.email}\n` : ""}\n👉 <a href="${adminUrl}"><b>Open Admin Panel</b></a>`;
  sendTelegramAlert(telegramMessage).catch(console.error);

  const user = await db.user.findFirst({
    where: { id: submitterUserId },
    select: { email: true, fullName: true },
  });
  if (user?.email) {
    sendBloodBankSubmittedUserEmail({
      to: user.email,
      fullName: user.fullName,
      organization: bank.organization,
    }).catch(console.error);
  }

  await db.notification.create({
    data: {
      userId: submitterUserId,
      title: "Blood bank application submitted",
      message: `${bank.organization} is pending admin approval. We will email you when it is approved.`,
      link: "/profile",
    },
  });
}

/** After admin approves a blood bank. */
export async function notifyBloodBankApproved(bankId: string): Promise<void> {
  const bank = await db.bloodBank.findFirst({
    where: { id: bankId },
    select: {
      id: true,
      organization: true,
      city: true,
      district: true,
      state: true,
      address: true,
      mobileNo: true,
      email: true,
      slug: true,
      userId: true,
    },
  });
  if (!bank) return;

  const base = appBaseUrl();
  const publicPageUrl = `${base}${bloodBankPublicPath(bank)}`;
  const panelUrl = `${base}/bloodbank-panel`;

  const owner = bank.userId
    ? await db.user.findFirst({
        where: { id: bank.userId },
        select: { email: true, fullName: true },
      })
    : null;

  const recipients = new Map<string, { email: string; fullName?: string }>();
  if (owner?.email) {
    recipients.set(owner.email.toLowerCase(), { email: owner.email, fullName: owner.fullName });
  }
  if (bank.email && bank.email.includes("@")) {
    const key = bank.email.toLowerCase();
    if (!recipients.has(key)) {
      recipients.set(key, { email: bank.email, fullName: owner?.fullName });
    }
  }

  for (const { email, fullName } of Array.from(recipients.values())) {
    sendBloodBankApprovedEmail({
      to: email,
      fullName,
      organization: bank.organization,
      publicPageUrl,
      panelUrl,
    }).catch(console.error);
  }

  if (bank.userId) {
    await db.notification.create({
      data: {
        userId: bank.userId,
        title: "Blood bank approved",
        message: `${bank.organization} is now live on BloodJunction.`,
        link: bloodBankPublicPath(bank),
      },
    });
  }
}

/** After admin rejects a blood bank. */
export async function notifyBloodBankRejected(bankId: string): Promise<void> {
  const bank = await db.bloodBank.findFirst({
    where: { id: bankId },
    select: {
      organization: true,
      userId: true,
      email: true,
    },
  });
  if (!bank) return;

  const owner = bank.userId
    ? await db.user.findFirst({
        where: { id: bank.userId },
        select: { email: true, fullName: true },
      })
    : null;

  const recipients = new Map<string, { email: string; fullName?: string }>();
  if (owner?.email) {
    recipients.set(owner.email.toLowerCase(), { email: owner.email, fullName: owner.fullName });
  }
  if (bank.email && bank.email.includes("@")) {
    const key = bank.email.toLowerCase();
    if (!recipients.has(key)) {
      recipients.set(key, { email: bank.email, fullName: owner?.fullName });
    }
  }

  for (const { email, fullName } of Array.from(recipients.values())) {
    sendBloodBankRejectedEmail({
      to: email,
      fullName,
      organization: bank.organization,
    }).catch(console.error);
  }

  if (bank.userId) {
    await db.notification.create({
      data: {
        userId: bank.userId,
        title: "Blood bank application not approved",
        message: `${bank.organization} was not approved. Check your email for details.`,
        link: "/profile",
      },
    });
  }
}
