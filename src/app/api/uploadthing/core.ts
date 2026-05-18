import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

import { getAuthUserFromRequest } from "@/lib/server-auth";

const f = createUploadthing();

export const ourFileRouter = {
  /** Single image for BloodBankCamp banner (blood bank panel, JWT via Authorization). */
  campBannerImage: f({
    image: { maxFileSize: "8MB", maxFileCount: 1 },
  })
    .middleware(async ({ req }) => {
      const user = getAuthUserFromRequest(req);
      if (!user) throw new UploadThingError("Unauthorized");
      return { userId: user.id };
    })
    .onUploadComplete(async ({ file }) => {
      return { url: file.url, ufsUrl: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
