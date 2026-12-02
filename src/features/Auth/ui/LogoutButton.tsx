import { useNavigate } from "react-router-dom";
import { useLogoutMutation } from "@/features/Auth/api/authApi.ts";
import { ROUTES } from "@/shared/config/routes.ts";

export default function LogoutButton({ iconOnly = false }: { iconOnly?: boolean }) {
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
      type="button"
      aria-label="Выход"
      title={iconOnly ? "Выход" : undefined}
      onClick={handleLogout}
      disabled={isLoading}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M8 7V6c0-3 1-4 4-4h5c3 0 4 1 4 4v12c0 3-1 4-4 4h-5c-3 0-4-1-4-4v-1M8.2 4.5H7c-3 0-4 .8-4 4v7c0 3.2 1 4 4 4h1.2M6 12h9m-7-2-2 2 2 2" />
      </svg>
      {!iconOnly && "Выход"}
    </button>
  );
}
