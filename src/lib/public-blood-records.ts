import type { Prisma } from "@prisma/client";

export const publicDonorSelect = {
  id: true,
  fullName: true,
  bloodGroup: true,
  mobileNo: true,
  state: true,
  district: true,
  city: true,
  pincode: true,
  createdAt: true,
} satisfies Prisma.BloodDonorsSelect;

export const publicBloodBankSelect = {
  id: true, organization: true, organizationId: true, slug: true, status: true,
  state: true, district: true, city: true, pincode: true, address: true, fullAddress: true,
  latitude: true, longitude: true, mobileNo: true, altMobileNo: true, email: true,
  website: true, serviceTime: true, image: true, createdAt: true, lastStockUpdate: true,
  inventoryMode: true,
  stockAplus: true, stockAminus: true, stockBplus: true, stockBminus: true,
  stockABplus: true, stockABminus: true, stockOplus: true, stockOminus: true,
} satisfies Prisma.BloodBankSelect;

export const publicBloodRequestSelect = {
  id: true,
  patientName: true,
  bloodGroup: true,
  bloodQuantity: true,
  city: true,
  district: true,
  hospitalAddress: true,
  needDate: true,
  mobileNo: true,
  priorityType: true,
} satisfies Prisma.BloodRequestSelect;
