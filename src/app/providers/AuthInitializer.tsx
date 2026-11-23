import { type ReactNode, useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import { authSession, subscribeToSession } from "@/shared/lib/authSession";
import { refreshSession } from "@/shared/api/refreshSession";
import { requestRefresh } from "@/shared/api/requestRefresh";
import { sessionSynced } from "@/features/Auth/model/authSlice";
import { baseApi } from "@/shared/api/baseApi";
import { recoverInterruptedLogin } from "@/features/Auth/model/sessionOperations";

import { syncQuizSession } from "@/app/appStore";

interface AuthInitializerProps {
  children: ReactNode;
}

export default function AuthInitializer({ children }: AuthInitializerProps) {
  const dispatch = useAppDispatch();

  const isAuthChecked = useAppSelector((state) => state.auth.isAuthChecked);

  const [attempt, setAttempt] = useState(0);
  const [initializationError, setInitializationError] = useState<string | null>(null);
  const previousCacheScope = useRef<string | null>(null);

  useEffect(() => {
    let disposed = false;

    const reportError = (error: unknown) => {
      if (disposed) return;

      console.error("Ошибка проверки сессии:", error);

      setInitializationError("Не удалось проверить авторизацию. Попробуйте ещё раз.");
    };

    const unsubscribe = subscribeToSession((session) => {
      const accessMode = session.status === "authenticated" ? "user" : "guest";

      const cacheScope = `${session.epoch}:${accessMode}`;

      if (previousCacheScope.current !== cacheScope) {
        previousCacheScope.current = cacheScope;

        syncQuizSession(cacheScope);
        dispatch(baseApi.util.resetApiState());
      }

      dispatch(sessionSynced({ status: session.status }));
      if (session.status === "authenticating") {
        void recoverInterruptedLogin(session.epoch).catch(reportError);
      }
    }, reportError);

    const initialize = async () => {
      try {
        const session = await authSession.current();

        if (disposed) return;

        if (session.status !== "unknown") {
          return;
        }

        const outcome = await refreshSession(session, requestRefresh);

        if (disposed) return;

        if (outcome.kind === "error") {
          const current = await authSession.current();

          if (!disposed && current.epoch === session.epoch && current.status === "unknown") {
            reportError(outcome.error);
          }
        }
      } catch (error) {
        reportError(error);
      }
    };

    void initialize();

    return () => {
      disposed = true;
      unsubscribe();
    };
  }, [dispatch, attempt]);

  if (!isAuthChecked) {
    if (initializationError !== null) {
      return (
        <div role="alert">
          <p>{initializationError}</p>

          <button
            type="button"
            onClick={() => {
              setInitializationError(null);
              setAttempt((value) => value + 1);
            }}
          >
            Повторить
          </button>
        </div>
      );
    }

    return <div>Проверяем авторизацию...</div>;
  }

  return <>{children}</>;
}
