import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query";

import { API_BASE_URL } from "@/shared/config/api";
import { authSession } from "@/shared/lib/authSession";
import { refreshSession } from "./refreshSession";
import { requestRefresh } from "./requestRefresh";

const baseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: "include",
  timeout: 15_000,
});

function withToken(args: string | FetchArgs, token: string | null): FetchArgs {
  const request = typeof args === "string" ? { url: args } : args;
  const headers = new Headers();
  const source = request.headers;

  if (source instanceof Headers) {
    source.forEach((value, name) => {
      headers.set(name, value);
    });
  } else if (Array.isArray(source)) {
    for (const pair of source) {
      const [name, value] = pair;

      if (pair.length !== 2 || name === undefined || value === undefined) {
        throw new Error("Заголовок должен содержать имя и значение");
      }

      headers.append(name, value);
    }
  } else if (source !== undefined) {
    for (const [name, value] of Object.entries(source)) {
      if (value !== undefined) {
        headers.set(name, value);
      }
    }
  }

  if (token !== null) {
    headers.set("Authorization", `Bearer ${token}`);
  } else {
    headers.delete("Authorization");
  }

  return {
    ...request,
    headers,
  };
}

function customError(message: string) {
  return {
    error: {
      status: "CUSTOM_ERROR" as const,
      error: message,
    },
  };
}

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  try {
    const started = await authSession.current();

    if (api.signal.aborted) {
      return customError("REQUEST_ABORTED");
    }

    const result = await baseQuery(withToken(args, started.token), api, extraOptions);

    const afterRequest = await authSession.current();

    if (afterRequest.epoch !== started.epoch) {
      return customError("SESSION_CHANGED");
    }

    if (api.signal.aborted) {
      return customError("REQUEST_ABORTED");
    }

    if (result.error?.status !== 401) {
      return result;
    }

    if (started.status !== "authenticated") {
      return result;
    }

    const outcome = await refreshSession(started, requestRefresh);

    if (api.signal.aborted) {
      return customError("REQUEST_ABORTED");
    }

    if (outcome.kind === "stale") {
      return customError("SESSION_CHANGED");
    }

    if (outcome.kind === "expired") {
      return result;
    }

    if (outcome.kind === "error") {
      return customError(
        outcome.error instanceof Error ? outcome.error.message : "Не удалось обновить сессию",
      );
    }

    const renewed = await authSession.current();

    if (
      renewed.epoch !== started.epoch ||
      renewed.status !== "authenticated" ||
      renewed.token === null
    ) {
      return customError("SESSION_CHANGED");
    }

    if (api.signal.aborted) {
      return customError("REQUEST_ABORTED");
    }

    const retryResult = await baseQuery(withToken(args, renewed.token), api, extraOptions);

    const afterRetry = await authSession.current();

    if (afterRetry.epoch !== started.epoch) {
      return customError("SESSION_CHANGED");
    }

    if (api.signal.aborted) {
      return customError("REQUEST_ABORTED");
    }

    return retryResult;
  } catch (error) {
    return customError(error instanceof Error ? error.message : "Не удалось выполнить запрос");
  }
};

export const baseApi = createApi({
  tagTypes: ["SpecializationList", "Skills"],
  reducerPath: "baseApi",
  baseQuery: baseQueryWithReauth,
  endpoints: () => ({}),
});
