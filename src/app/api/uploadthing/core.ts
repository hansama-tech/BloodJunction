import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

import { getAuthUserFromRequest } from "@/lib/server-auth";

const f = createUploadthing();

const authenticatedImageUpload = f({
  image: { maxFileSize: "8MB", maxFileCount: 1 },
})
  .middleware(async ({ req }) => {
    const user = getAuthUserFromRequest(req);
    if (!user) throw new UploadThingError("Unauthorized");
    return { userId: user.id };
  })
  .onUploadComplete(async ({ file }) => {
    return { url: file.url, ufsUrl: file.ufsUrl };
  });

export const ourFileRouter = {
  /** Single image for BloodBankCamp banner (blood bank panel, JWT via Authorization). */
  campBannerImage: authenticatedImageUpload,
  /** Cover / facility images for events, news, blogs, blood banks (JWT via Authorization). */
  contentImage: authenticatedImageUpload,
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
