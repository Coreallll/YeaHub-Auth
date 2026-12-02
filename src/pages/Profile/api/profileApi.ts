import { baseApi } from "@/shared/api/baseApi.ts";
import type { UserRole } from "@/features/Auth";
import type { SocialLink } from "../model/socialLinks";

export interface ProfileUser {
  id: string;
  username: string;
  city?: string;
  country?: string;
  avatarUrl?: string;
}

export interface ProfessionalProfile {
  socialNetwork?: SocialLink[];
  specializationId?: number;
  id: string;
  isActive?: boolean;
  description?: string;
  profileSkills: { id: number; title: string; imageSrc?: string | null }[];
}

export function getActiveProfile(profiles: ProfessionalProfile[] = []) {
  return profiles.find((profile) => profile.isActive) ?? profiles[0];
}

interface ProfileResponse extends ProfileUser {
  userRoles: UserRole[];
  phone?: string;
  email: string;
  isVerified: boolean;
  profiles: ProfessionalProfile[];
}

export type UserChanges = Pick<ProfileUser, "username" | "city" | "country"> & {
  avatarImage?: string;
};
export interface ProfileChanges {
  description?: string;
  profileSkills?: string[];
  socialNetwork?: SocialLink[];
}

export const profileApi = baseApi.enhanceEndpoints({ addTagTypes: ["MyProfile"] }).injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query<ProfileResponse, void>({
      query: () => ({
        url: "/auth/profile",
      }),
      providesTags: ["MyProfile"],
    }),
    getRelatedUser: builder.query<ProfileUser, string>({
      query: (id) => `/users/related-users/${encodeURIComponent(id)}`,
    }),
    updateProfileUser: builder.mutation<unknown, { id: string; body: UserChanges }>({
      query: ({ id, body }) => ({ url: `/users/${encodeURIComponent(id)}`, method: "PATCH", body }),
      invalidatesTags: (_result, error) => (error ? [] : ["MyProfile"]),
    }),
    updateProfessionalProfile: builder.mutation<unknown, { id: string; body: ProfileChanges }>({
      query: ({ id, body }) => ({
        url: `/profiles/${encodeURIComponent(id)}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, error) => (error ? [] : ["MyProfile"]),
    }),
  }),
});

export const {
  useGetProfileQuery,
  useGetRelatedUserQuery,
  useUpdateProfileUserMutation,
  useUpdateProfessionalProfileMutation,
} = profileApi;
