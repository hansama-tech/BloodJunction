import { recordManualReview } from "@/lib/admin-activity-server";
import { db } from "../../../../../db/connect";
import { adminReviewHandlers } from "@/lib/admin-review";

export const dynamic = "force-dynamic";

const handlers = adminReviewHandlers({
  legacyKeys: ["PendingEvent", "ApproveEvent", "RejectedEvent"],
  list: (status, query, skip, take) => db.eventBlock.findMany({
    where: {
      status,
      ...(query && { OR: [{ title: { contains: query, mode: "insensitive" } }, { author: { contains: query, mode: "insensitive" } }, { address: { contains: query, mode: "insensitive" } }, { email: { contains: query, mode: "insensitive" } }] }),
    },
    skip, take, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  }),
  read: (id) => db.eventBlock.findUnique({ where: { id } }),
  async update(id, status, previous, actor) {
    const updated = await db.$transaction(async (tx) => {
      const result = await tx.eventBlock.updateMany({
        where: { id, status: previous.status, updatedAt: previous.updatedAt },
        data: { status },
      });
      if (!result.count) return null;
      await recordManualReview(tx, "events", status, actor, id, previous.title);
      if (previous.userId) {
        const decision = status === "APPROVED" ? "approved" : status === "REJECTED" ? "rejected" : "returned to review";
        await tx.notification.create({
          data: {
            userId: previous.userId,
            title: "Event submission " + decision,
            message: previous.title + " was " + decision + ".",
            link: "/profile#events",
          },
        });
      }
      return tx.eventBlock.findUnique({ where: { id } });
    });
    return updated;
  },
});

export const GET = handlers.GET;
export const PUT = handlers.PUT;
