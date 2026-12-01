import { recordManualReview } from "@/lib/admin-activity-server";
import { db } from "../../../../../db/connect";
import { adminReviewHandlers } from "@/lib/admin-review";

export const dynamic = "force-dynamic";

const handlers = adminReviewHandlers({
  legacyKeys: ["PendingBlog", "ApproveBlog", "RejectedBlog"],
  list: (status, query, skip, take) => db.blogBlock.findMany({
    where: {
      status,
      ...(query && { OR: [{ title: { contains: query, mode: "insensitive" } }, { author: { contains: query, mode: "insensitive" } }, { email: { contains: query, mode: "insensitive" } }] }),
    },
    skip, take, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  }),
  read: (id) => db.blogBlock.findUnique({ where: { id } }),
  async update(id, status, previous, actor) {
    const updated = await db.$transaction(async (tx) => {
      const result = await tx.blogBlock.updateMany({
        where: { id, status: previous.status, updatedAt: previous.updatedAt },
        data: { status },
      });
      if (!result.count) return null;
      await recordManualReview(tx, "blogs", status, actor, id, previous.title);
      if (previous.userId) {
        const decision = status === "APPROVED" ? "approved" : status === "REJECTED" ? "rejected" : "returned to review";
        await tx.notification.create({
          data: {
            userId: previous.userId,
            title: "Blog submission " + decision,
            message: previous.title + " was " + decision + ".",
            link: "/profile#blogs",
          },
        });
      }
      return tx.blogBlock.findUnique({ where: { id } });
    });
    return updated;
  },
});

export const GET = handlers.GET;
export const PUT = handlers.PUT;
