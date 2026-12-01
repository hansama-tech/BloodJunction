import type { ApprovalCategory } from "@/lib/submission-approval";

export const activityActions = {
  AUTO_APPROVAL_ENABLED: "Enabled automatic approval",
  AUTO_APPROVAL_DISABLED: "Disabled automatic approval",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  RETURNED_TO_REVIEW: "Returned to review",
} as const;

export const activitySources = { MANUAL: "Manual", AUTOMATIC: "Automatic" } as const;
export const activityPageSize = 25;

export type ActivityAction = keyof typeof activityActions;
export type ActivitySource = keyof typeof activitySources;
export type AdminActivityEntry = {
  id: string;
  category: ApprovalCategory;
  action: ActivityAction;
  source: ActivitySource;
  actor: string | null;
  targetId: string | null;
  targetLabel: string | null;
  createdAt: string;
};
