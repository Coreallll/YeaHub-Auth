import { useEffect } from "react";
import { usePagination } from "@/shared/lib/usePagination.ts";
import { useQuestionFilters } from "./useQuestionFilters";
import { useGetQuestionsQuery } from "@/pages/Questions/api/questionsApi.ts";

interface UseQuestionsOptions {
  isFree?: boolean;
}

export const useQuestions = ({ isFree }: UseQuestionsOptions = { isFree: true }) => {
  const { currentPage, cardsOnPage, changePage } = usePagination();

  const filters = useQuestionFilters();

  const {
    currentData: questions,
    isLoading,
    isError: isQuestionsError,
    isFetching: isQuestionsFetching,
  } = useGetQuestionsQuery(filters, {
    skip: isFree !== true,
  });

  const isQuestionsLoading =
    isFree === undefined || isLoading || (!questions && isQuestionsFetching);

  const totalQuestionsPages = questions ? Math.ceil(questions.length / cardsOnPage) : 0;

  const startPageIndex = (currentPage - 1) * cardsOnPage;

  const questionsData = questions?.slice(startPageIndex, startPageIndex + cardsOnPage);

  useEffect(() => {
    if (!questions) return;

    if (totalQuestionsPages > 0 && currentPage > totalQuestionsPages) {
      changePage(totalQuestionsPages);
    }
  }, [currentPage, totalQuestionsPages, questions, changePage]);

  return {
    questionsData: questionsData ?? [],
    isQuestionsLoading,
    isQuestionsFetching,
    isQuestionsError,
    currentPage,
    totalQuestionsPages,
    cardsOnPage,
  };
};
