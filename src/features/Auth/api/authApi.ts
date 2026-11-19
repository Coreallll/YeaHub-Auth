import { createApi } from "@reduxjs/toolkit/query/react";
import type { SignUp } from "@/features/Auth/model/types.ts";

import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";

import { rawAuthQuery } from "@/shared/api/rawAuthQuery";
import { signInSession, signOutSession } from "@/features/Auth/model/sessionOperations";

export interface LoginFormValues {
  email: string;
  password: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

interface AuthSessionResponse {
  access_token: string;
  epoch: string;
}

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: rawAuthQuery,
  endpoints: (build) => ({
    login: build.mutation<AuthSessionResponse, LoginRequest>({
      async queryFn(auth, api, extraOptions) {
        let requestError: FetchBaseQueryError | undefined;

        try {
          const outcome = await signInSession(async () => {
            const result = await rawAuthQuery(
              {
                url: "auth/login",
                method: "POST",
                body: auth,
              },
              api,
              extraOptions,
            );

            if (result.error) {
              requestError = result.error;
              throw result.error;
            }

            const data = result.data;

            if (
              typeof data !== "object" ||
              data === null ||
              !("access_token" in data) ||
              typeof data.access_token !== "string" ||
              data.access_token.trim() === ""
            ) {
              throw new Error("Сервер не вернул корректный access_token");
            }

            return { access_token: data.access_token };
          });

          if (outcome.kind === "stale") {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: "SESSION_CHANGED",
              },
            };
          }

          return {
            data: {
              ...outcome.data,
              epoch: outcome.epoch,
            },
          };
        } catch (error) {
          return {
            error: requestError ?? {
              status: "CUSTOM_ERROR",
              error: error instanceof Error ? error.message : "Не удалось выполнить вход",
            },
          };
        }
      },
    }),
    register: build.mutation<AuthSessionResponse, SignUp>({
      async queryFn(registration, api, extraOptions) {
        let requestError: FetchBaseQueryError | undefined;

        try {
          const outcome = await signInSession(async () => {
            const result = await rawAuthQuery(
              {
                url: "auth/signUp",
                method: "POST",
                body: registration,
              },
              api,
              extraOptions,
            );

            if (result.error) {
              requestError = result.error;
              throw result.error;
            }

            const data = result.data;

            if (
              typeof data !== "object" ||
              data === null ||
              !("access_token" in data) ||
              typeof data.access_token !== "string" ||
              data.access_token.trim() === ""
            ) {
              throw new Error("Сервер не вернул корректный access_token");
            }

            return { access_token: data.access_token };
          });

          if (outcome.kind === "stale") {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: "SESSION_CHANGED",
              },
            };
          }

          return {
            data: {
              ...outcome.data,
              epoch: outcome.epoch,
            },
          };
        } catch (error) {
          return {
            error: requestError ?? {
              status: "CUSTOM_ERROR",
              error: error instanceof Error ? error.message : "Не удалось выполнить регистрацию",
            },
          };
        }
      },
    }),
    logout: build.mutation<void, void>({
      async queryFn(_arg, api, extraOptions) {
        let requestError: FetchBaseQueryError | undefined;

        try {
          await signOutSession(async (token) => {
            const headers = new Headers();

            if (token !== null) {
              headers.set("Authorization", `Bearer ${token}`);
            }

            const result = await rawAuthQuery(
              {
                url: "auth/logout",
                method: "GET",
                headers,
              },
              api,
              extraOptions,
            );

            if (result.error) {
              requestError = result.error;
              throw result.error;
            }
          });

          return { data: undefined };
        } catch (error) {
          return {
            error: requestError ?? {
              status: "CUSTOM_ERROR",
              error: error instanceof Error ? error.message : "Не удалось выполнить выход",
            },
          };
        }
      },
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useLogoutMutation } = authApi;
