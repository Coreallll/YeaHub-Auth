import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { API_BASE_URL } from "@/shared/config/api";

export const rawAuthQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: "include",
  timeout: 15_000,
});
