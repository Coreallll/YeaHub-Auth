import { useGetSkillsQuery } from "@/features/Filters/api/skillsApi.ts";
import { skipToken } from "@reduxjs/toolkit/query";

export const useSkills = (spec?: string) => {
  const {
    currentData,
    isLoading: isSkillsLoading,
    isFetching: isSkillsFetching,
    isError: isSkillsError,
  } = useGetSkillsQuery(
    spec !== undefined && Number.isSafeInteger(Number(spec)) && Number(spec) > 0
      ? { spec }
      : skipToken,
  );

  return {
    skills: currentData ?? [],
    isSkillsReady: currentData !== undefined && !isSkillsFetching && !isSkillsError,
    isSkillsLoading,
    isSkillsFetching,
    isSkillsError,
  };
};
