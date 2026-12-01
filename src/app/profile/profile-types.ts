import type { BloodBank, BloodDonors, BloodRequest, BlogBlock, EventBlock, NewsBlock, User } from "@prisma/client";
import type { getBloodRequestUnitProgress } from "@/lib/blood-request-quantity";

export type ProfileDetails = Pick<User, "id" | "fullName" | "userName" | "email" | "bloodType" | "donationCount">;
export type ProfileDonor = Pick<BloodDonors, "id" | "fullName" | "bloodGroup" | "city" | "district" | "state" | "isAvailable" | "lastDonationDate">;
export type ProfileRequest = Pick<BloodRequest, "id" | "patientName" | "bloodGroup" | "hospitalAddress" | "city" | "district" | "needDate" | "bloodQuantity" | "priorityType" | "mobileNo" | "status" | "stage"> & {
  createdAt: string;
  unitProgress: ReturnType<typeof getBloodRequestUnitProgress>;
};
export type ProfileBank = Pick<BloodBank, "id" | "organization" | "city" | "district" | "state" | "slug" | "status"> & { createdAt: string };
export type ProfilePost = Pick<BlogBlock | EventBlock | NewsBlock, "id" | "title" | "status"> & { createdAt: string };
export type ProfileDonation = { id: string; donorId: string; collectedAt: string; bloodGroup: string; bloodBank: { organization: string } };
export type ProfileData = ProfileDetails & {
  donors: ProfileDonor[];
  recordedDonations: ProfileDonation[];
  requests: ProfileRequest[];
  bloodBanks: ProfileBank[];
  events: ProfilePost[];
  newses: ProfilePost[];
  blogs: ProfilePost[];
};
