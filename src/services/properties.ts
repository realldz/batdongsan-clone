import { api } from "@/lib/api";

export type PropertyType = "sale" | "rent";
export type PropertyStatus = "pending" | "active" | "sold" | "rented" | "hidden" | "draft" | "rejected" | "expired";

export type VipBadge = "none" | "silver" | "gold" | "diamond";

export interface PropertyDisplayMeta {
  vipBadge: VipBadge;
  isVip: boolean;
  isPushed: boolean;
  cardSize: "sm" | "md" | "lg" | "xl";
  rankScore: number;
}

export interface PropertyCoordinates {
  lat: number;
  lng: number;
}

export interface PropertyAmenities {
  camera: boolean;
  baove: boolean;
  pccc: boolean;
}

export interface PropertyRentDetails {
  moveInTime?: string;
  electricityPrice?: string;
  waterPrice?: string;
  internetPrice?: string;
}

export interface Property {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
  title: string;
  description: string;
  type: PropertyType;
  price: number | string;
  area: number;
  address: string;
  district?: string;
  province?: string;
  ward?: string;
  street?: string;
  coordinates: PropertyCoordinates;
  images?: string[];
  direction?: string;
  legalInfo?: string;
  status?: PropertyStatus;
  host?: string | PropertyOwner;
  owner?: PropertyOwner;
  user?: PropertyOwner;
  bedrooms?: number;
  bathrooms?: number;
  certificateType?: string;
  furnitureStatus?: string;
  negotiable?: boolean;
  frontageMeters?: number;
  alleyMeters?: number;
  totalFloors?: number;
  floor?: number;
  pricePerM2?: number | string;
  interior?: string;
  balconyDirection?: string;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  amenities?: PropertyAmenities | null;
  rentDetails?: PropertyRentDetails | null;
  tier?: number;
  boostedAt?: string | Date;
  expiresAt?: string | Date;
  pushLevel?: "normal" | "pushed" | "vip" | "vip_pushed";
  pushExpiredAt?: string | Date;
  viewCount?: number;
  vipLevel?: number;
  display?: PropertyDisplayMeta;
}

export interface PropertyOwner {
  id?: string;
  fullName?: string;
  name?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  role?: string | number;
}

export interface PropertySearchParams {
  page?: number;
  perPage?: number;
  title?: string;
  type?: PropertyType;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  address?: string;
  district?: string;
  province?: string;
  ward?: string;
  bedrooms?: number;
  direction?: string;
  certificateType?: string;
  negotiable?: boolean;
  status?: Exclude<PropertyStatus, "rejected">;
}

export interface CreatePropertyRequest {
  title: string;
  description: string;
  type: PropertyType;
  price: number;
  area: number;
  address: string;
  district?: string;
  province?: string;
  ward?: string;
  street?: string;
  coordinates: PropertyCoordinates;
  images?: string[];
  direction?: string;
  legalInfo?: string;
  bedrooms?: number;
  bathrooms?: number;
  certificateType?: string;
  furnitureStatus?: string;
  negotiable?: boolean;
  frontageMeters?: number;
  alleyMeters?: number;
  totalFloors?: number;
  floor?: number;
  pricePerM2?: number;
  interior?: string;
  balconyDirection?: string;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  amenities?: PropertyAmenities | null;
  rentDetails?: PropertyRentDetails | null;
}

export type UpdatePropertyRequest = Partial<CreatePropertyRequest> & { startDate?: Date | string };

function buildQuery(params: object) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if ((typeof value === "string" || typeof value === "number" || typeof value === "boolean") && value !== "") {
      query.set(key, String(value));
    }
  });

  const text = query.toString();
  return text ? `?${text}` : "";
}

export async function searchProperties(params: PropertySearchParams = {}) {
  return api.get<Property[]>(`/properties${buildQuery(params)}`, { cache: "no-store" });
}

export async function getPropertyById(id: string) {
  return api.get<Property>(`/properties/${id}`, { cache: "no-store" });
}

export async function compareProperties(ids: string[]) {
  return api.get<Property[]>(`/properties/compare${buildQuery({ ids: ids.join(",") })}`, { cache: "no-store" });
}

export async function createProperty(data: CreatePropertyRequest) {
  return api.post<Property>("/properties", data);
}

export async function saveDraft(data: Partial<CreatePropertyRequest>) {
  return api.post<Property>("/properties/draft", data);
}

export async function updateDraft(id: string, data: Partial<CreatePropertyRequest>) {
  return api.patch<Property>(`/properties/${id}/draft`, data);
}

export async function updateProperty(id: string, data: UpdatePropertyRequest) {
  return api.patch<Property>(`/properties/${id}`, data);
}

export async function getMyProperties(params?: {
  page?: number;
  perPage?: number;
  title?: string;
  status?: PropertyStatus;
  type?: PropertyType;
}) {
  return api.get<Property[]>(`/properties/my${buildQuery(params ?? {})}`, { cache: "no-store" });
}

export async function deleteProperty(id: string) {
  return api.delete<{ message?: string }>(`/properties/${id}`);
}

export async function updatePropertyStatus(id: string, status: PropertyStatus) {
  return api.put<Property>(`/properties/${id}/status`, { status });
}

export async function boostProperty(id: string, pushType: "pushed" | "vip_pushed") {
  return api.post<Property>(`/properties/${id}/boost`, { pushType });
}

// Nâng cấp gói tin (1=Bạc, 2=Vàng, 3=Kim Cương) — backend chặn hạ cấp
export async function upgradePropertyTier(id: string, tier: number) {
  return api.post<Property>(`/properties/${id}/upgrade-tier`, { tier });
}

export interface BoostQuota {
  tier: number;
  boostMultiplier: number;
  monthlyBoostQuota: number;
  boostQuotaUsed: number;
  boostQuotaResetAt: string | null;
  boostBasePrice: number;
  boostVipPrice: number;
}

export async function getBoostQuota(): Promise<BoostQuota> {
  return api.get<BoostQuota>("/properties/boost-quota");
}
