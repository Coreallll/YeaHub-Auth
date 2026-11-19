import { combineReducers } from "@reduxjs/toolkit";
import { baseApi } from "@/shared/api/baseApi.ts";
import quizStateReducer from "@/pages/Quiz/model/quizSlice.ts";
import { authReducer } from "@/features/Auth/model/authSlice.ts";
import { authApi } from "@/features/Auth/api/authApi";

export const rootReducer = combineReducers({
  [baseApi.reducerPath]: baseApi.reducer,
  [authApi.reducerPath]: authApi.reducer,
  quizState: quizStateReducer,
  auth: authReducer,
});
