import { db } from "../../db/connect";
import type { Prisma, Status } from "@prisma/client";
import type { ActivityAction, ActivitySource } from "@/lib/admin-activity";
import type { ApprovalCategory } from "@/lib/submission-approval";

type Activity = {
  category: ApprovalCategory;
  action: ActivityAction;
  source: ActivitySource;
  actor?: string;
  targetId?: string;
  targetLabel?: string;
};

export async function recordAdminActivity(tx: Prisma.TransactionClient, activity: Activity) {
  await tx.adminActivity.create({ data: activity });
}

export function recordManualReview(
  tx: Prisma.TransactionClient,
  category: ApprovalCategory,
  status: Status,
  actor: string,
  targetId: string,
  targetLabel: string,
) {
  return recordAdminActivity(tx, {
    category,
    action: status === "PENDING" ? "RETURNED_TO_REVIEW" : status,
    source: "MANUAL",
    actor,
    targetId,
    targetLabel,
  });
}

export function createAuditedSubmission<T extends { id: string }>(
  category: ApprovalCategory,
  status: "PENDING" | "APPROVED",
  targetLabel: string,
  create: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  if (status === "PENDING") return create(db);
  return db.$transaction(async (tx) => {
    const submission = await create(tx);
    await recordAdminActivity(tx, {
      category,
      action: "APPROVED",
      source: "AUTOMATIC",
      targetId: submission.id,
      targetLabel,
    });
    return submission;
  });
}
