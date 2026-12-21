import type { User } from "@/shared/types/main";

export interface Specialization {
  id: number;
  title: string;
  slug?: string;
  description: string | null;
  imageSrc?: string | null;
}

export interface CreateSpecializationRequest {
  context: "PLATFORM";
  skillIds: number[];
  title: string;
  description: string;
  specializationImage?: string;
}

export interface SpecializationsPageParams {
  page: number;
  limit: number;
  title?: string;
}

export interface SpecializationListItem extends Specialization {
  createdAt: string;
  createdBy?: User | null;
}

export interface SpecializationsResponse {
  data: SpecializationListItem[];
  page: number;
  limit: number;
  total: number;
}
