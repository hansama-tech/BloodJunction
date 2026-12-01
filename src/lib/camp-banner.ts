/** Two preset banners for BloodBankCamp listings and detail heroes. */

export const CAMP_BANNER_IDS = ["A", "B"] as const;

export type CampBannerId = (typeof CAMP_BANNER_IDS)[number];

export const CAMP_BANNER_PRESET_IMAGE: Record<CampBannerId, string> = {
  A: "/camp-banners/community-registration.jpg",
  B: "/camp-banners/banner-b.svg",
};

export const CAMP_BANNER_OPTIONS: { id: CampBannerId; title: string; subtitle: string }[] = [
  { id: "A", title: "Red banner", subtitle: "Default art" },
  { id: "B", title: "Teal banner", subtitle: "Medical style art" },
];

export function normalizeCampBannerVariant(v: unknown): CampBannerId {
  const u = String(v ?? "A").trim().toUpperCase();
  return u === "B" ? "B" : "A";
}

/** Allow same-origin paths or http(s) URLs only. */
export function sanitizeBannerImageUrl(raw: unknown): string | null {
  if (raw == null) return null;
  const s = String(raw).trim();
  if (!s) return null;
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  if (/^https?:\/\//i.test(s)) return s;
  return null;
}

export function campBannerImageSrc(camp: {
  bannerImageUrl?: string | null;
  bannerVariant?: unknown;
}): string {
  const custom = sanitizeBannerImageUrl(camp.bannerImageUrl);
  if (custom) return custom;
  return CAMP_BANNER_PRESET_IMAGE[normalizeCampBannerVariant(camp.bannerVariant)];
}

/** Card hero gradient over image (`bg-gradient-to-t` trailing half). */
export function campListingCardGradientClass(variant: unknown): string {
  return normalizeCampBannerVariant(variant) === "B"
    ? "from-slate-900/92 via-blue-950/72 to-teal-600/35"
    : "from-black/70 via-red-950/55 to-rose-500/30";
}

export function campListingChipClass(variant: unknown): string {
  return normalizeCampBannerVariant(variant) === "B"
    ? "bg-white/95 text-teal-900 shadow border border-teal-100"
    : "bg-white/95 text-red-800 shadow border border-red-100";
}

export function campDetailHeroClass(variant: unknown): string {
  return normalizeCampBannerVariant(variant) === "B"
    ? "bg-gradient-to-br from-teal-800 via-blue-900 to-slate-900 text-white"
    : "bg-gradient-to-br from-red-700 via-rose-700 to-red-900 text-white";
}
