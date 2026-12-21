export { default as SpecializationImage } from "./ui/SpecializationImage";
export {
  useCreateSpecializationMutation,
  useGetSpecializationByIdQuery,
  useGetSpecializationsPageQuery,
  useGetSpecializationsQuery,
} from "./api/specializationsApi";
export type {
  CreateSpecializationRequest,
  Specialization,
  SpecializationListItem,
  SpecializationsPageParams,
  SpecializationsResponse,
} from "./model/specializationTypes";
