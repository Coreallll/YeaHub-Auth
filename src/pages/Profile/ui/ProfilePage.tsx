import { useGetProfileQuery } from "@/pages/Profile/api/profileApi.ts";

export default function ProfilePage() {
  const { data: profileData, isLoading, isError } = useGetProfileQuery();

  if (isLoading) {
    return <div>Загружаем профиль...</div>;
  }

  if (isError || !profileData) {
    return <div>Не удалось загрузить профиль.</div>;
  }

  return (
    <div className="mainWrapper">
      <div className="mainContent">
        <div>Никнейм: {profileData?.username}</div>
        <div>Email: {profileData?.email}</div>
        <div>Верификация: {profileData?.isVerified ? "Есть" : "Нет"}</div>
      </div>
    </div>
  );
}
