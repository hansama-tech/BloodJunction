import { recordManualReview } from "@/lib/admin-activity-server";
import { db } from "../../../../../db/connect";
import { adminReviewHandlers, ReviewConflict } from "@/lib/admin-review";
import { notifyBloodBankApproved, notifyBloodBankRejected } from "@/lib/bloodbank-notify";
import { bloodBankPublicPath } from "@/lib/bloodbank-slug";

export const dynamic = "force-dynamic";

const handlers = adminReviewHandlers({
  legacyKeys: ["PendingBloodBank", "ApproveBloodBank", "RejectedBloodBank"],
  list: (status, query, skip, take) => db.bloodBank.findMany({
    where: {
      status,
      ...(query && { OR: [{ organization: { contains: query, mode: "insensitive" } }, { city: { contains: query, mode: "insensitive" } }, { district: { contains: query, mode: "insensitive" } }, { state: { contains: query, mode: "insensitive" } }, { email: { contains: query, mode: "insensitive" } }, { mobileNo: { contains: query, mode: "insensitive" } }] }),
    },
    skip, take, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  }),
  read: (id) => db.bloodBank.findUnique({ where: { id } }),
  async update(id, status, previous, actor) {
    const updated = await db.$transaction(async (tx) => {
      if (previous.status === "APPROVED" && status !== "APPROVED") {
        const activeClaims = await tx.bloodRequest.count({
          where: { assignedBloodBankId: id, status: "PENDING", stage: "CLAIMED" },
        });
        if (activeClaims) throw new ReviewConflict("Resolve the branch’s claimed blood requests before changing its approval.");
      }
      const result = await tx.bloodBank.updateMany({
        where: { id, status: previous.status, updatedAt: previous.updatedAt },
        data: { status },
      });
      if (!result.count) return null;
      await recordManualReview(tx, "bloodBanks", status, actor, id, previous.organization);
      if (previous.userId) {
        const decision = status === "APPROVED" ? "approved" : status === "REJECTED" ? "rejected" : "returned to review";
        await tx.notification.create({
          data: {
            userId: previous.userId,
            title: "Blood bank application " + decision,
            message: previous.organization + " was " + decision + ".",
            link: status === "APPROVED" ? bloodBankPublicPath(previous) : "/profile#banks",
          },
        });
      }
      return tx.bloodBank.findUnique({ where: { id } });
    });
    if (updated && status === "APPROVED") await notifyBloodBankApproved(id).catch(() => {});
    if (updated && status === "REJECTED") await notifyBloodBankRejected(id).catch(() => {});
    return updated;
  },
});

export const GET = handlers.GET;
export const PUT = handlers.PUT;
