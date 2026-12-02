import { Navigate, Outlet } from "react-router-dom";
import { hasAdminRole } from "@/features/Auth";
import { useGetProfileQuery } from "@/pages/Profile";
import { ROUTES } from "@/shared/config/routes";

export default function RequireAdmin() {
  const { currentData: profile, isFetching, isError, refetch } = useGetProfileQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  if (isFetching) {
    return <p role="status">Проверяем права доступа…</p>;
  }

  if (isError || !profile) {
    return (
      <div role="alert">
        <p>Не удалось проверить права доступа.</p>
        <button type="button" onClick={() => void refetch()}>Повторить</button>
      </div>
    );
  }

  return hasAdminRole(profile.userRoles) ? <Outlet /> : <Navigate to={ROUTES.forbidden} replace />;
}
