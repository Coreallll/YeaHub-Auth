import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "@/shared/api/baseApi.ts";
import { loadQuizState, saveQuizState } from "@/pages/Quiz/model/quizState.ts";
import { rootReducer } from "@/app/appReducer.ts";
import { authApi } from "@/features/Auth/api/authApi";

import { restoreQuiz } from "@/pages/Quiz/model/quizSlice";

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware, authApi.middleware),
});

let quizScope: string | null = null;
let previousQuiz = store.getState().quizState;

export function syncQuizSession(scope: string) {
  if (scope === quizScope) return;
  quizScope = scope;
  store.dispatch(restoreQuiz(loadQuizState(scope)));
}

store.subscribe(() => {
  const quiz = store.getState().quizState;
  if (quizScope && quiz !== previousQuiz) saveQuizState(quizScope, quiz);
  previousQuiz = quiz;
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
