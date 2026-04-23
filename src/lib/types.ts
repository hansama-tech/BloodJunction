// Shared TypeScript interfaces for BloodJunction API responses

export interface StatsData {
  totalBlogs: number;
  totalApproveBlogs: number;
  totalPendingBlogs: number;
  totalRejectedBlogs: number;
  totalEvent: number;
  totalApproveEvent: number;
  totalPendingEvent: number;
  totalRejectedEvent: number;
  totalNews: number;
  totalApproveNews: number;
  totalPendingNews: number;
  totalRejectedNews: number;
  totalBloodBank: number;
  totalApproveBloodBank: number;
  totalPendingBloodBank: number;
  totalRejectedBloodBank: number;
  totalBloodDonors: number;
  totalBloodRequest: number;
  totalUser: number;
  bloodGroupAP: number;
  bloodGroupAN: number;
  bloodGroupBP: number;
  bloodGroupBN: number;
  bloodGroupOP: number;
  bloodGroupON: number;
  bloodGroupABP: number;
  bloodGroupABN: number;
}

export interface UserData {
  id: string;
  fullName: string;
  email: string;
  userName?: string;
  bloodType?: string;
  donationCount: number;
  badges: string[];
  createdAt: string;
  updatedAt: string;
}
