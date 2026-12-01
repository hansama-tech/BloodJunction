export type PanelTab = "dashboard" | "inventory" | "requests" | "donors" | "units" | "camps" | "reports" | "settings" | "expenses";

export type WalkinGeo = {
  state: string;
  district: string;
  city: string;
  pincode: string;
  village: string;
  fullAddress: string;
  latitude: number | null;
  longitude: number | null;
};

export type BloodUnitUiStatus = "COLLECTED" | "TESTING" | "AVAILABLE" | "ISSUED" | "DISCARDED";
export type UnitExpiryFilter = "all" | "expired" | "notExpired" | "soon";
export type RequestView = "open" | "claimed" | "partial" | "fulfilled";
