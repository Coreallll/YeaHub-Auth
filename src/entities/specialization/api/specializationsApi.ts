import { baseApi } from "@/shared/api/baseApi.ts";
import type {
  Specialization,
  SpecializationListItem,
  SpecializationsPageParams,
  SpecializationsResponse,
} from "@/entities/specialization";

function specializationsPageRequest({ page, limit, title }: SpecializationsPageParams) {
  return { url: "specializations", params: { page, limit, title } };
}

export const specializationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSpecializationById: builder.query<Specialization, number>({
      query: (id) => `specializations/${id}`,
    }),
    getSpecializationsPage: builder.query<SpecializationsResponse, SpecializationsPageParams>({
      query: specializationsPageRequest,
    }),
    getSpecializations: builder.query<SpecializationListItem[], number | void>({
      async queryFn(_, _api, _extraOptions, baseQuery) {
        const limit = 100;

        const firstResult = await baseQuery(specializationsPageRequest({ page: 1, limit }));

        if (firstResult.error) {
          return { error: firstResult.error };
        }

        const firstResponse = firstResult.data as SpecializationsResponse;

        const allSpecializations = [...firstResponse.data];

        const totalPages = Math.ceil(firstResponse.total / firstResponse.limit);

        for (let page = 2; page <= totalPages; page++) {
          const result = await baseQuery(specializationsPageRequest({ page, limit }));

          if (result.error) {
            return { error: result.error };
          }

          const response = result.data as SpecializationsResponse;

          allSpecializations.push(...response.data);
        }

        return {
          data: allSpecializations,
        };
      },
    }),
  }),
});

export const {
  useGetSpecializationByIdQuery,
  useGetSpecializationsPageQuery,
  useGetSpecializationsQuery,
} = specializationsApi;
