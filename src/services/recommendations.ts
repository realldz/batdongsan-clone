import { api } from "@/lib/api";
import type { Property, PropertyType } from "@/services/properties";

export interface RecommendationResult {
  sale: Property[];
  rent: Property[];
}

// BE trả cả sale + rent (guest nhận default top, user nhận theo view history).
export async function getRecommendations(): Promise<RecommendationResult> {
  return api.get<RecommendationResult>("/recommendations", { cache: "no-store" });
}

// Chọn nhánh theo type; undefined (trang chủ) gộp cả sale + rent.
export function pickByType(result: RecommendationResult, type?: PropertyType): Property[] {
  if (type === "rent") return result.rent ?? [];
  if (type === "sale") return result.sale ?? [];
  // Trang chủ: gộp cả sale + rent
  return [...(result.sale ?? []), ...(result.rent ?? [])];
}
