import { LoginForm } from "@/features/Auth";
import { FormBottomBlock } from "@/shared/ui/FormBottomBlock";
import { FormContent } from "@/shared/ui/FormContent";
import { useAppSelector } from "@/shared/lib/hooks.ts";
import { Navigate, useLocation } from "react-router-dom";
import { ROUTES } from "@/shared/config/routes.ts";

export default function LoginPage() {
  const { isAuthenticated, isAuthChecked } = useAppSelector((state) => state.auth);
  const location = useLocation();

  const routeState = location.state as { from?: string } | null;

  const from =
    typeof routeState?.from === "string" &&
    routeState.from.startsWith("/") &&
    !routeState.from.startsWith("//")
      ? routeState.from
      : "/";

  if (!isAuthChecked) {
    return <div>Проверяем авторизацию...</div>;
  }
  if (isAuthenticated) {
    return (
      <Navigate
        to={from}
        replace
      />
    );
  }
  return (
    <>
      <FormContent>
        <h1>Вход в личный кабинет</h1>
        <LoginForm />
      </FormContent>
      <FormBottomBlock
        text="Нет аккаунта?"
        linkText="Зарегистрироваться"
        to={ROUTES.register}
      />
    </>
  );
}
