import { db } from "../../db/connect";
import { sendCampStaffEmails } from "@/lib/email";

function appBaseUrl(): string {
  const domain = process.env.DOMAIN_NAME || "localhost:3000";
  return domain.includes("http") ? domain : `http://${domain}`;
}

function campContentKey(c: {
  title: string;
  startAt: Date;
  endAt: Date | null;
  address: string;
  city: string;
  district: string;
  state: string;
  pincode: string | null;
  latitude: number | null;
  longitude: number | null;
  description: string | null;
  status: string;
  contactName: string | null;
  contactPhone: string | null;
}): string {
  return JSON.stringify({
    title: c.title,
    startAt: c.startAt?.toISOString?.() ?? String(c.startAt),
    endAt: c.endAt?.toISOString?.() ?? (c.endAt ? String(c.endAt) : null),
    address: c.address,
    city: c.city,
    district: c.district,
    state: c.state,
    pincode: c.pincode,
    lat: c.latitude,
    lng: c.longitude,
    description: c.description ?? "",
    status: c.status,
    contactName: c.contactName ?? "",
    contactPhone: c.contactPhone ?? "",
  });
}

type CampRow = {
  id: string;
  title: string;
  startAt: Date;
  endAt: Date | null;
  address: string;
  city: string;
  district: string;
  state: string;
  bloodBankId: string;
};

export async function notifyCampAssigneesNewCamp(camp: CampRow, assigneeUserIds: string[]): Promise<void> {
  const ids = Array.from(new Set(assigneeUserIds.map(String))).filter(Boolean);
  if (ids.length === 0) return;

  const [bank, users] = await Promise.all([
    db.bloodBank.findFirst({
      where: { id: camp.bloodBankId as any },
      select: { organization: true, city: true },
    }),
    db.user.findMany({
      where: { id: { in: ids as any } },
      select: { id: true, fullName: true, email: true },
    }),
  ]);

  const branchLabel = bank ? `${bank.organization} (${bank.city})` : "Blood bank";
  const publicUrl = `${appBaseUrl()}/camp/${camp.id}`;
  const when = camp.startAt ? new Date(camp.startAt).toLocaleString() : "";

  await Promise.all(
    users.map((u) =>
      db.notification.create({
        data: {
          userId: u.id as any,
          title: "Camp duty assigned",
          message: `${branchLabel}: "${camp.title}" — ${when}. Tap to view the public camp page.`,
          link: publicUrl,
        },
      })
    )
  );

  sendCampStaffEmails({
    variant: "assigned",
    recipients: users.map((u) => ({ email: u.email, fullName: u.fullName })),
    campTitle: camp.title,
    branchLabel,
    startAtLabel: when,
    venueLine: [camp.address, camp.city, camp.district].filter(Boolean).join(" · "),
    publicUrl,
  }).catch((e) => console.error("notifyCampAssigneesNewCamp email:", e));
}

export async function notifyCampAssigneesAfterUpdate(args: {
  existing: any;
  updated: any;
}): Promise<void> {
  const { existing, updated } = args;
  const prevIds = [...(existing.assignedStaffUserIds ?? [])].map(String);
  const nextIds = [...(updated.assignedStaffUserIds ?? [])].map(String);
  const prevSet = new Set(prevIds);
  const added = nextIds.filter((id) => !prevSet.has(id));

  const contentChanged =
    campContentKey({
      title: existing.title,
      startAt: existing.startAt,
      endAt: existing.endAt,
      address: existing.address,
      city: existing.city,
      district: existing.district,
      state: existing.state,
      pincode: existing.pincode ?? null,
      latitude: existing.latitude ?? null,
      longitude: existing.longitude ?? null,
      description: existing.description ?? null,
      status: String(existing.status),
      contactName: existing.contactName ?? null,
      contactPhone: existing.contactPhone ?? null,
    }) !==
    campContentKey({
      title: updated.title,
      startAt: updated.startAt,
      endAt: updated.endAt,
      address: updated.address,
      city: updated.city,
      district: updated.district,
      state: updated.state,
      pincode: updated.pincode ?? null,
      latitude: updated.latitude ?? null,
      longitude: updated.longitude ?? null,
      description: updated.description ?? null,
      status: String(updated.status),
      contactName: updated.contactName ?? null,
      contactPhone: updated.contactPhone ?? null,
    });

  const [bank, usersForAdded, usersForAll] = await Promise.all([
    db.bloodBank.findFirst({
      where: { id: updated.bloodBankId as any },
      select: { organization: true, city: true },
    }),
    added.length
      ? db.user.findMany({
          where: { id: { in: added as any } },
          select: { id: true, fullName: true, email: true },
        })
      : Promise.resolve([]),
    contentChanged && nextIds.length > 0
      ? db.user.findMany({
          where: { id: { in: nextIds as any } },
          select: { id: true, fullName: true, email: true },
        })
      : Promise.resolve([]),
  ]);

  const branchLabel = bank ? `${bank.organization} (${bank.city})` : "Blood bank";
  const publicUrl = `${appBaseUrl()}/camp/${updated.id}`;
  const when = updated.startAt ? new Date(updated.startAt).toLocaleString() : "";
  const venueLine = [updated.address, updated.city, updated.district].filter(Boolean).join(" · ");

  if (contentChanged && nextIds.length > 0) {
    await Promise.all(
      usersForAll.map((u) =>
        db.notification.create({
          data: {
            userId: u.id as any,
            title: "Camp details updated",
            message: `"${updated.title}" (${branchLabel}) — ${when}. Check time or venue if you are assigned.`,
            link: publicUrl,
          },
        })
      )
    );
    sendCampStaffEmails({
      variant: "updated",
      recipients: usersForAll.map((u) => ({ email: u.email, fullName: u.fullName })),
      campTitle: updated.title,
      branchLabel,
      startAtLabel: when,
      venueLine,
      publicUrl,
    }).catch((e) => console.error("notifyCampAssigneesAfterUpdate (updated) email:", e));
    return;
  }

  if (added.length > 0) {
    await Promise.all(
      usersForAdded.map((u) =>
        db.notification.create({
          data: {
            userId: u.id as any,
            title: "Camp duty assigned",
            message: `${branchLabel}: "${updated.title}" — ${when}.`,
            link: publicUrl,
          },
        })
      )
    );
    sendCampStaffEmails({
      variant: "assigned",
      recipients: usersForAdded.map((u) => ({ email: u.email, fullName: u.fullName })),
      campTitle: updated.title,
      branchLabel,
      startAtLabel: when,
      venueLine,
      publicUrl,
    }).catch((e) => console.error("notifyCampAssigneesAfterUpdate (assigned) email:", e));
  }
}
