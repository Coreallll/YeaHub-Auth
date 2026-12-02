import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ROUTES } from "@/shared/config/routes";
import arrowDown from "@/shared/assets/icons/arrowDown.svg";
import figmaIcon from "@/shared/assets/icons/socialsIcons/figma.svg";
import { skipToken } from "@reduxjs/toolkit/query";
import {
  useGetProfileQuery,
  getActiveProfile,
  useGetRelatedUserQuery,
  type ProfileUser,
  type ProfessionalProfile,
} from "../api/profileApi";
import ProfileEditor, { EditButton, type ProfileSection } from "./ProfileEditor";
import styles from "./ProfilePage.module.css";
import ProfileShell from "./ProfileShell";
import { readSocialLinks } from "../model/socialLinks";
import { SocialIcons } from "./SocialLinks";

interface CardsProps {
  user: ProfileUser;
  owner?: { email: string; isVerified: boolean; profiles: ProfessionalProfile[] };
  refreshing: boolean;
}

function ProfileDescription({ text }: { text: string }) {
  const paragraph = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const element = paragraph.current;
    if (!element || expanded) return;
    const observer = new ResizeObserver(() =>
      setOverflows(element.scrollHeight > element.clientHeight + 1),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [expanded, text]);
  return (
    <>
      <p
        ref={paragraph}
        className={styles.description}
        data-preview={!expanded}
        data-overflow={overflows}
      >
        {text}
      </p>
      {overflows && (
        <button
          type="button"
          className={styles.expandDescription}
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "Свернуть" : "Развернуть"}
          <img src={arrowDown} alt="" width="20" height="20" />
        </button>
      )}
    </>
  );
}

function ProfileCards({ user, owner, refreshing }: CardsProps) {
  const [section, setSection] = useState<ProfileSection | null>(null);
  const profile = getActiveProfile(owner?.profiles);
  const skills = profile?.profileSkills ?? [];
  const location = [user.city, user.country].filter(Boolean).join(", ");
  const fields = [user.username.trim(), user.city?.trim(), user.country?.trim()];
  if (profile) fields.push(profile.description?.trim(), skills[0]?.title);
  const completion = Math.round((100 * fields.filter(Boolean).length) / fields.length);
  function editButton(target: ProfileSection, label: string) {
    if (!owner || (target !== "identity" && !profile) || target === section) return null;
    return (
      <EditButton
        label={label}
        onClick={() => setSection(target)}
        disabled={section !== null || refreshing}
      />
    );
  }
  const editor = section && owner && (
    <ProfileEditor
      section={section}
      user={user}
      profile={profile}
      onClose={() => setSection(null)}
    />
  );
  return (
    <div className={styles.profile}>
      <section className={`${styles.card} ${styles.summary}`}>
        {user.avatarUrl ? (
          <img
            className={styles.avatar}
            src={user.avatarUrl}
            alt=""
          />
        ) : (
          <div
            className={styles.avatar}
            aria-hidden="true"
          >
            {Array.from(user.username.trim())[0]?.toLocaleUpperCase("ru") || "Я"}
          </div>
        )}
        <div>
          <div className={styles.identity}>
            <h1 className={styles.name}>{user.username}</h1>
            {owner?.isVerified && <span className={styles.badge}>Email подтверждён</span>}
          </div>
          {location && <p className={styles.location}>{location}</p>}
          {owner && (
            <>
              <div className={styles.contacts}>
                <p>{owner.email}</p>
                {!owner.isVerified && <p>Email ещё не подтверждён</p>}
              </div>
              <SocialIcons
                links={readSocialLinks(profile?.id ?? user.id, profile?.socialNetwork)}
              />
            </>
          )}
        </div>
        {editButton("identity", "Редактировать основные сведения")}
        {section === "identity" && editor}
      </section>
      {owner && (
        <>
          <section className={styles.card}>
            <h2 className={styles.heading}>Обо мне</h2>
            {editButton("about", "Редактировать описание")}
            {section === "about" ? (
              editor
            ) : (
              <ProfileDescription text={profile?.description || "Описание пока не добавлено."} />
            )}
          </section>
          <section className={styles.card}>
            <h2 className={styles.heading}>Навыки</h2>
            {editButton("skills", "Редактировать навыки")}
            {section === "skills" ? (
              editor
            ) : skills.length ? (
              <ul className={styles.skills}>
                {skills.map((skill) => {
                  const icon = skill.imageSrc || (skill.title.toLowerCase() === "figma" && figmaIcon);
                  return (
                    <li key={skill.id}>
                      {icon && <img src={icon} alt="" width="20" height="20" />}
                      <span>{skill.title}</span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className={styles.detail}>Навыки пока не указаны.</p>
            )}
          </section>
          <section className={styles.card}>
            <h2 className={styles.heading}>Профиль заполнен на {completion}%</h2>
            <p className={styles.detail}>
              Дополните личную информацию{profile && ", расскажите о себе и укажите навыки"}.
            </p>
            <Link
              className={styles.fillProfile}
              to={ROUTES.profileEdit}
            >
              {completion === 100 ? "Редактировать профиль" : "Заполнить профиль"}
            </Link>
          </section>
        </>
      )}
    </div>
  );
}

export default function ProfilePage() {
  const { userId } = useParams();
  const me = useGetProfileQuery();
  const mine = me.currentData;
  const ownPage = !userId || mine?.id === userId;
  const other = useGetRelatedUserQuery(mine && userId && !ownPage ? userId : skipToken);
  const user = ownPage ? mine : other.currentData;

  return (
    <ProfileShell username={mine?.username ?? ""} avatarUrl={mine?.avatarUrl}>
      {me.isError || (!ownPage && other.isError) ? (
        <p>Не удалось загрузить профиль.</p>
      ) : !mine || !user ? (
        <p>Загружаем профиль...</p>
      ) : (
        <ProfileCards
          key={user.id}
          user={user}
          {...(ownPage && { owner: mine })}
          refreshing={me.isFetching}
        />
      )}
    </ProfileShell>
  );
}
