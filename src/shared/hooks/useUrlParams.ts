import { useCallback } from "react";
import { useLocation, useSearchParams, type SetURLSearchParams } from "react-router-dom";

export function useUrlParams() {
  const [searchParams, updateSearchParams] = useSearchParams();
  const location = useLocation();
  const setSearchParams = useCallback<SetURLSearchParams>(
    (next, options) => updateSearchParams(next, { state: location.state, ...options }),
    [updateSearchParams, location.state],
  );

  function setParam(key: string, value: string | null) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);

      if (value === null) {
        next.delete(key);
      } else {
        next.set(key, value);
      }

      return next;
    });
  }

  return { searchParams, setSearchParams, setParam };
}
