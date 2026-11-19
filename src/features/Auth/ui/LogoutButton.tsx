import { useNavigate } from "react-router-dom";
import { useLogoutMutation } from "@/features/Auth/api/authApi.ts";
import { ROUTES } from "@/shared/config/routes.ts";

export default function LogoutButton() {
  const navigate = useNavigate();

  const [logout, { isLoading }] = useLogoutMutation();

  const handleLogout = async () => {
    const operation = logout();

    navigate(ROUTES.login, { replace: true });

    try {
      await operation.unwrap();
    } catch (error) {
      console.error("Ошибка серверного выхода", error);
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isLoading}
    >
      Выход
    </button>
  );
}
