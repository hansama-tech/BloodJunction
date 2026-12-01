import { NextResponse } from "next/server";
import type { Status } from "@prisma/client";
import { requireAdmin } from "@/lib/admin-auth";

export const REVIEW_STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;
export const REVIEW_PAGE_SIZE = 25;
export class ReviewConflict extends Error {}

function isStatus(value: unknown): value is Status {
  return REVIEW_STATUSES.some((status) => status === value);
}

type ReviewOptions<T extends { id: string; status: Status; updatedAt: Date }> = {
  list: (status: Status, query: string, skip: number, take: number) => Promise<T[]>;
  read: (id: string) => Promise<T | null>;
  update: (id: string, status: Status, previous: T, actor: string) => Promise<T | null>;
  legacyKeys: readonly [string, string, string];
};

export function adminReviewHandlers<T extends { id: string; status: Status; updatedAt: Date }>(options: ReviewOptions<T>) {
  return {
    async GET(req: Request) {
      const denied = requireAdmin(req);
      if (denied) return denied;
      const params = new URL(req.url).searchParams;
      const status = params.get("status");
      const query = (params.get("q") ?? "").trim();
      const page = Number(params.get("page") ?? 1);
      if ((status !== null && !isStatus(status)) || !Number.isSafeInteger(page) || page < 1 || page > 10000 || query.length > 120) {
        return NextResponse.json({ success: false, message: "Invalid review filters." }, { status: 400 });
      }
      try {
        const response = { headers: { "Cache-Control": "private, no-store" } };
        if (isStatus(status)) {
          const data = await options.list(status, query, (page - 1) * REVIEW_PAGE_SIZE, REVIEW_PAGE_SIZE + 1);
          return NextResponse.json({ success: true, data: data.slice(0, REVIEW_PAGE_SIZE), hasNext: data.length > REVIEW_PAGE_SIZE }, response);
        }
        const lists = await Promise.all(REVIEW_STATUSES.map((value) => options.list(value, "", 0, 100)));
        return NextResponse.json({ success: true, ...Object.fromEntries(options.legacyKeys.map((key, index) => [key, lists[index]])) }, response);
      } catch {
        return NextResponse.json({ success: false, message: "Could not load the review queue." }, { status: 500 });
      }
    },
    async PUT(req: Request) {
      const denied = requireAdmin(req);
      if (denied) return denied;
      const data = await req.json().catch(() => null);
      const id = data?.id;
      const status = data?.status;
      if (typeof id !== "string" || !/^[a-f0-9]{24}$/i.test(id) || !isStatus(status) ||
          (data.expectedStatus !== undefined && !isStatus(data.expectedStatus))) {
        return NextResponse.json({ success: false, message: "Choose a valid submission and decision." }, { status: 400 });
      }
      try {
        const previous = await options.read(id);
        if (!previous) return NextResponse.json({ success: false, message: "Submission not found." }, { status: 404 });
        if (previous.status === status) return NextResponse.json({ success: true, data: previous });
        if (data.expectedStatus !== undefined && data.expectedStatus !== previous.status ||
            data.expectedUpdatedAt !== undefined && data.expectedUpdatedAt !== previous.updatedAt.toISOString()) {
          return NextResponse.json({ success: false, message: "This submission changed. Refresh the queue and review it again." }, { status: 409 });
        }
        // Basic authentication admits exactly the configured admin account.
        const updated = await options.update(id, status, previous, process.env.ADMIN_USERNAME!);
        if (!updated) return NextResponse.json({ success: false, message: "This submission changed. Refresh the queue and review it again." }, { status: 409 });
        return NextResponse.json({ success: true, data: updated });
      } catch (error) {
        if (error instanceof ReviewConflict || (typeof error === "object" && error !== null && "code" in error && error.code === "P2034")) {
          return NextResponse.json({ success: false, message: error instanceof ReviewConflict ? error.message : "This submission changed. Refresh the queue and review it again." }, { status: 409 });
        }
        return NextResponse.json({ success: false, message: "Could not save the review decision." }, { status: 500 });
      }
    },
  };
}
