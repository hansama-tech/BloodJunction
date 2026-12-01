import { db } from "../../db/connect";
import { autoApprovalSettingKey, type ApprovalCategory } from "@/lib/submission-approval";

export async function getNewSubmissionStatus(category: ApprovalCategory): Promise<"APPROVED" | "PENDING"> {
  const setting = await db.systemSetting.findUnique({
    where: { key: autoApprovalSettingKey(category) },
    select: { value: true },
  });
  return setting?.value === "true" ? "APPROVED" : "PENDING";
}
