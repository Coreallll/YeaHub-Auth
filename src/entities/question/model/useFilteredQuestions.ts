import { useParams } from "react-router-dom";
import { useFilters } from "@/features/Filters/model/useFilters";

import { useMemo } from "react";
import { useGetQuestionsQuery } from "@/pages/Questions/api/questionsApi";

export function useFilteredQuestions(skip: boolean) {
  const { specFilter, skillsFilter, complexityFilter, rateFilter, searchFilter } = useFilters();
  const { collectionId } = useParams();

  const query = useGetQuestionsQuery(
    {
      specFilter,
      skillsFilter,
      complexityFilter,
      rateFilter,
      ...(collectionId !== undefined && { collectionId: Number(collectionId) }),
    },
    { skip },
  );
  const search = searchFilter.trim().toLocaleLowerCase();
  const { currentData } = query;
  const questions = useMemo(
    () =>
      search
        ? currentData?.filter((question) => question.title.toLocaleLowerCase().includes(search))
        : currentData,
    [currentData, search],
  );
  return {
    questions,
    isFetching: query.isFetching,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
