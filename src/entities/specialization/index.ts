export { default as SpecializationImage } from "./ui/SpecializationImage";
export {
  useGetSpecializationByIdQuery,
  useGetSpecializationsPageQuery,
  useGetSpecializationsQuery,
} from "./api/specializationsApi";
export type {
  Specialization,
  SpecializationListItem,
  SpecializationsPageParams,
  SpecializationsResponse,
} from "./model/specializationTypes";
