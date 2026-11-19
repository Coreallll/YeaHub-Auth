import { useParams } from "react-router-dom";
import { useFilters } from "@/features/Filters/model/useFilters";

export function useQuestionFilters() {
  const { specFilter, skillsFilter, complexityFilter, rateFilter, searchFilter } = useFilters();
  const { collectionId } = useParams();

  return {
    specFilter,
    skillsFilter,
    complexityFilter,
    rateFilter,
    searchFilter: searchFilter.trim(),
    ...(collectionId !== undefined && { collectionId: Number(collectionId) }),
  };
}
