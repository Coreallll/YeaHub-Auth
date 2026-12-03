import type { User } from "@/shared/types/main";

export interface Specialization {
  id: number;
  title: string;
  slug: string;
  description: string;
  imageSrc: string | null;
}

export interface SpecializationsPageParams {
  page: number;
  limit: number;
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
