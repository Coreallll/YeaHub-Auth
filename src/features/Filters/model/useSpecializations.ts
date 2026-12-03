import { useGetSpecializationsQuery } from "@/entities/specialization";

export const useSpecializations = () => {
  const {
    data: specs = [],
    isLoading: isSpecsLoading,
    isError: isSpecsError,
  } = useGetSpecializationsQuery();

  return {
    specs,
    isSpecsLoading,
    isSpecsError,
  };
};
