import type { BoostQuota } from "@/services/properties";
import type { PricingInfo } from "@/services/pricing";

export interface BoostQuote {
  isFree: boolean;
  price: number;
  freeRemaining: number;
}

// Mirror chính xác công thức boost() backend (property.service.ts:436-454).
// Giá VIP lấy từ boostVipPrice (admin cấu hình trong DB), KHÔNG tự nhân boostBasePrice * 3.
// KHÔNG "sửa cho đẹp": nhánh trả phí nhân boostMultiplier lên cả effectiveBasePrice.
export function computeBoostQuote(
  quota: BoostQuota,
  currentPushLevel: string | undefined,
  pushType: "pushed" | "vip_pushed",
): BoostQuote {
  const { tier, boostMultiplier, monthlyBoostQuota, boostQuotaUsed, boostBasePrice, boostVipPrice } = quota;
  const freeRemaining = Math.max(0, monthlyBoostQuota - boostQuotaUsed);

  const isVipPush = pushType === "vip_pushed";
  const isUpgrade = currentPushLevel === "pushed" && isVipPush;

  const hasFreeBoost = !isVipPush && tier > 0 && boostQuotaUsed < monthlyBoostQuota;
  if (hasFreeBoost) {
    return { isFree: true, price: 0, freeRemaining };
  }

  const effectiveBasePrice = isUpgrade
    ? Math.ceil(boostVipPrice - boostBasePrice)
    : isVipPush
      ? Math.ceil(boostVipPrice)
      : boostBasePrice;

  const multiplier = tier === 0 ? 1 : boostMultiplier;
  const price = Math.ceil(effectiveBasePrice * multiplier);
  return { isFree: false, price, freeRemaining };
}

export interface TierUpgradeQuote {
  price: number;
  remainingDays: number;
}

// Mirror backend upgradeTier() (property.service.ts): phí = chênh lệch giá tháng
// prorate theo ngày còn lại. Backend là nguồn tính phí thật, đây chỉ để hiển thị.
export function computeTierUpgradeQuote(
  pricing: PricingInfo,
  currentTier: number,
  newTier: number,
  expiresAt?: string | Date,
): TierUpgradeQuote | null {
  if (!expiresAt || newTier <= currentTier) return null;

  const expires = new Date(expiresAt).getTime();
  const now = Date.now();
  if (Number.isNaN(expires) || expires <= now) return null;

  const monthlyByTier: Record<number, number> = {
    0: pricing.boostBasePrice,
    1: pricing.vipSilverMonthlyPrice,
    2: pricing.vipGoldMonthlyPrice,
    3: pricing.vipDiamondMonthlyPrice,
  };

  const remainingDays = Math.ceil((expires - now) / (24 * 60 * 60 * 1000));
  const price = Math.round(
    ((monthlyByTier[newTier] - monthlyByTier[currentTier]) / 30) * remainingDays,
  );
  return { price, remainingDays };
}
