import { FormBottomBlock } from "@/shared/ui/FormBottomBlock";
import { FormContent } from "@/shared/ui/FormContent";
import { RegisterForm } from "@/features/Auth";
import { ROUTES } from "@/shared/config/routes.ts";
import { Navigate } from "react-router-dom";
import { useAppSelector } from "@/shared/lib/hooks";

export default function RegisterPage() {
  const { isAuthenticated, isAuthChecked } = useAppSelector((state) => state.auth);

  if (!isAuthChecked) {
    return <div>Проверяем авторизацию...</div>;
  }

  if (isAuthenticated) {
    return (
      <Navigate
        to="/"
        replace
      />
    );
  }
  return (
    <>
      <FormContent>
        <h1>Регистрация</h1>
        <RegisterForm />
      </FormContent>
      <FormBottomBlock
        text="Уже есть аккаунт?"
        linkText="Войти"
        to={ROUTES.login}
      />
    </>
  );
}
