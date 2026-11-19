import styles from "./Header.module.css";
import { Link } from "react-router-dom";
import { useAppSelector } from "@/shared/lib/hooks.ts";
import { useLogoutMutation } from "@/features/Auth/api/authApi.ts";
import { ROUTES } from "@/shared/config/routes.ts";

export default function HeaderAuthButton({ className = "" }) {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  const [logout] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      await logout().unwrap();
    } catch (error) {
      console.error("Ошибка серверного выхода", error);
    }
  };

  return (
    <div className={`${styles.authButtons} ${className}`}>
      {isAuthenticated ? (
        <>
          <Link
            to={"/"}
            className={styles.authLink}
            onClick={handleLogout}
          >
            Выход
          </Link>
          <Link
            to={"/profile"}
            className={styles.authLinkFilled}
          >
            Профиль
          </Link>
        </>
      ) : (
        <>
          <Link
            to={ROUTES.login}
            className={styles.authLink}
          >
            Вход
          </Link>
          <Link
            to={ROUTES.register}
            className={styles.authLinkFilled}
          >
            Регистрация
          </Link>
        </>
      )}
    </div>
  );
}
