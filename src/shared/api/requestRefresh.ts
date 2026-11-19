import type { RefreshResponse } from "@/shared/api/refreshSession.ts";
import { API_BASE_URL } from "@/shared/config/api.ts";

export async function requestRefresh(): Promise<RefreshResponse> {
  const response = await fetch(`${API_BASE_URL}auth/refresh`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  if (response.status === 401) {
    return { kind: "rejected" };
  }

  if (!response.ok) {
    throw new Error(`Ошибка refresh: HTTP ${response.status}`);
  }

  const data: unknown = await response.json();

  if (
    typeof data !== "object" ||
    data === null ||
    !("access_token" in data) ||
    typeof data.access_token !== "string" ||
    data.access_token.trim() === ""
  ) {
    throw new Error("Сервер не вернул корректный access_token");
  }

  return {
    kind: "success",
    token: data.access_token,
  };
}
