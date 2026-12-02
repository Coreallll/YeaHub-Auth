import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGetSpecializationsQuery } from "@/features/Filters/api/specializationsApi";
import { getActiveProfile, useGetProfileQuery } from "../api/profileApi";
import ProfileEditor, { type ProfileSection } from "./ProfileEditor";
import ProfileShell from "./ProfileShell";
import styles from "./ProfilePage.module.css";

const sections = [
  { id: "identity", title: "Личная информация" },
  { id: "about", title: "Обо мне" },
  { id: "skills", title: "Навыки" },
] as const;

export default function ProfileEditPage() {
  const navigate = useNavigate();
  const { currentData: user, isError } = useGetProfileQuery();
  const profile = getActiveProfile(user?.profiles);
  const specs = useGetSpecializationsQuery(undefined, { skip: !profile?.specializationId });
  const specialization = specs.currentData?.find((item) => item.id === profile?.specializationId);
  const [section, setSection] = useState<ProfileSection>("identity");
  const steps = profile ? sections : sections.slice(0, 1);
  const index = steps.findIndex((step) => step.id === section);
  const next = steps[index + 1];
  const previous = steps[index - 1];

  return (
    <ProfileShell username={user?.username ?? ""} avatarUrl={user?.avatarUrl}>
      {isError ? (
        <p>Не удалось загрузить профиль.</p>
      ) : !user ? (
        <p>Загружаем профиль…</p>
      ) : (
        <section className={styles.card}>
          <h1 className={styles.heading}>Редактирование профиля</h1>
          <ol
            className={styles.sections}
            aria-label="Разделы формы"
          >
            {steps.map((item) => (
              <li
                key={item.id}
                aria-current={section === item.id ? "step" : undefined}
              >
                {item.title}
              </li>
            ))}
          </ol>
          <div className={section === "identity" ? styles.identityBody : styles.editorBody}>
            {section !== "identity" && (
              <div>
                <h2 className={styles.heading}>
                  {section === "about" ? "О себе любимом(-ой)" : "Твои навыки"}
                </h2>
                <p className={styles.stepHint}>
                  {section === "about"
                    ? "Расскажи о себе всему сообществу. Мы ценим человека не за его профессиональные качества, поэтому пиши всё, чем хочешь поделиться)"
                    : "Покажи что ты умеешь и в чём ты действительно хорошо"}
                </p>
              </div>
            )}
            <div>
              <ProfileEditor
                key={profile?.id ?? user.id}
                section={section}
                user={user}
                profile={profile}
                account={{
                  email: user.email,
                  phone: user.phone ?? "",
                  specialization:
                    specialization?.title ?? (specs.isFetching ? "Загружаем…" : "Не указана"),
                }}
                onClose={() => navigate("/profile")}
                {...(next && { onNext: () => setSection(next.id) })}
                {...(previous && { onBack: () => setSection(previous.id) })}
              />
            </div>
          </div>
        </section>
      )}
    </ProfileShell>
  );
}
