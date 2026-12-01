export const submissionApprovalCategories = [
  { key: "bloodBanks", label: "Blood banks" },
  { key: "blogs", label: "Blogs" },
  { key: "news", label: "News" },
  { key: "events", label: "Events" },
] as const;

export type ApprovalCategory = (typeof submissionApprovalCategories)[number]["key"];
export type AutoApprovalSettings = Record<ApprovalCategory, boolean>;

export function autoApprovalSettingKey(category: ApprovalCategory) {
  return "AUTO_APPROVE_" + category;
}
