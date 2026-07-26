import React from "react";
import type { Listing } from "../molecules/ListingCard";
import type { PricingInfo } from "@/services/pricing";
import { computeTierUpgradeQuote } from "@/lib/boost-pricing";

// Các gói tin có thể nâng lên (không gồm tier 0 — không cho hạ/giữ)
const UPGRADE_TIERS: { tier: number; label: string; badgeClass: string }[] = [
  {
    tier: 1,
    label: "Tin VIP Bạc",
    badgeClass:
      "bg-gradient-to-r from-slate-300 via-gray-300 to-slate-400 text-gray-800 border border-gray-300",
  },
  {
    tier: 2,
    label: "Tin VIP Vàng",
    badgeClass:
      "bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-amber-950 border border-amber-300",
  },
  {
    tier: 3,
    label: "Tin VIP Kim Cương",
    badgeClass: "bg-gradient-to-r from-red-500 via-rose-500 to-red-600 text-white",
  },
];

interface TierUpgradeSectionProps {
  listing: Listing;
  pricing?: PricingInfo | null;
  selectedTier: number | null;
  onSelect: (tier: number) => void;
}

// Section "Nâng cấp gói tin" trong BoostDialog: chỉ hiện các gói CAO HƠN gói
// hiện tại, phí = chênh lệch giá tháng prorate theo ngày còn lại của tin.
export function TierUpgradeSection({ listing, pricing, selectedTier, onSelect }: TierUpgradeSectionProps) {
  if (!pricing) return null;

  const options = UPGRADE_TIERS
    .filter((t) => t.tier > listing.tier)
    .map((t) => ({
      ...t,
      quote: computeTierUpgradeQuote(pricing, listing.tier, t.tier, listing.expiresAtRaw),
    }))
    .filter((t) => t.quote !== null);

  // Tin Kim Cương hoặc tin đã hết hạn: không còn gì để nâng
  if (options.length === 0) return null;

  return (
    <div>
      <div className="mb-3 text-sm font-extrabold uppercase tracking-[0.16em] text-gray-400">
        Nâng cấp gói tin
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const isActive = selectedTier === option.tier;

          return (
            <button
              key={option.tier}
              type="button"
              onClick={() => onSelect(option.tier)}
              className={`rounded-2xl border p-4 text-left transition-colors ${
                isActive
                  ? "border-primary bg-red-50 text-primary"
                  : "border-gray-200 bg-white text-gray-800 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-extrabold shadow-sm ${option.badgeClass}`}>
                  {option.label}
                </span>
                <div className="text-sm font-bold text-primary">
                  {option.quote!.price.toLocaleString("vi-VN")} đ
                </div>
              </div>
              <div className={`mt-2 text-xs font-medium ${isActive ? "text-red-500" : "text-gray-500"}`}>
                Còn {option.quote!.remainingDays} ngày hiển thị, phí chênh lệch tính theo ngày còn lại.
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
