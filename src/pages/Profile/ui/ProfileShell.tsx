import { useEffect, useRef, useState, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { hasAdminRole } from "@/features/Auth";
import LogoutButton from "@/features/Auth/ui/LogoutButton";
import { ROUTES } from "@/shared/config/routes";
import ProfileHeader from "./ProfileHeader";
import { Footer } from "@/widgets/Footer";
import { useGetProfileQuery } from "../api/profileApi";
import styles from "./ProfileShell.module.css";

import HomeIcon from "./icons/home.svg?react";
import ProfileIcon from "./icons/profile.svg?react";
import LearningIcon from "./icons/learning.svg?react";
import BlogIcon from "./icons/blog.svg?react";
import MentorsIcon from "./icons/mentors.svg?react";
import KnowledgeIcon from "./icons/knowledge.svg?react";
import AnalyticsIcon from "./icons/analytics.svg?react";
import SpecializationsIcon from "./icons/specializations.svg?react";

const linkGroups = [
  [
    { to: "/", label: "Главная", Icon: HomeIcon },
    { to: "/profile", label: "Мой профиль", Icon: ProfileIcon },
  ],
  [
    { to: "/quiz", label: "Обучение", Icon: LearningIcon },
    { label: "Блог", Icon: BlogIcon },
    { label: "Менторы", Icon: MentorsIcon },
    { to: ROUTES.questions, label: "База знаний", Icon: KnowledgeIcon },
    { label: "Аналитика", Icon: AnalyticsIcon },
  ],
];

const adminLinks = [
  { to: ROUTES.adminSpecializations, label: "Специализации", Icon: SpecializationsIcon },
];

export default function ProfileShell({ children }: { children: ReactNode }) {
  const { currentData: viewer, isFetching, isError } = useGetProfileQuery();
  const showAdminLinks = !isFetching && !isError && hasAdminRole(viewer?.userRoles);
  const visibleGroups = showAdminLinks ? [...linkGroups, adminLinks] : linkGroups;
  const [compact, setCompact] = useState(() => window.matchMedia("(max-width: 1024px)").matches);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const collapsed = compact ? !open : desktopCollapsed;

  useEffect(() => {
    const media = window.matchMedia("(max-width: 1024px)");
    function resize() {
      drawer.current?.close();
      setOpen(false);
      setCompact(media.matches);
    }
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);

  function toggleMenu() {
    if (!compact) {
      setDesktopCollapsed((value) => !value);
      return;
    }
    drawer.current?.showModal();
    setOpen(true);
  }

  const navigation = (
    <nav
      id="profile-navigation"
      aria-label="Личный кабинет"
      className={styles.sidebar}
    >
      {visibleGroups.map((links) => (
        <div
          key={links[0]?.to}
          className={styles.linkGroup}
        >
          {links.map(({ label, Icon, ...item }) => {
            const content = (
              <>
                <Icon aria-hidden="true" />
                <span className={styles.label}>{label}</span>
              </>
            );

            if (!item.to) {
              return (
                <span
                  key={label}
                  className={styles.link}
                  aria-disabled="true"
                  title={`${label} — раздел пока недоступен`}
                >
                  {content}
                </span>
              );
            }

            return (
              <NavLink
                key={label}
                to={item.to}
                end={item.to !== "/profile"}
                onClick={() => drawer.current?.close()}
                aria-label={label}
                title={collapsed ? label : undefined}
                className={() => styles.link}
              >
                {content}
              </NavLink>
            );
          })}
        </div>
      ))}
      <div className={styles.logout}>
        <LogoutButton iconOnly={collapsed} />
      </div>
    </nav>
  );

  return (
    <>
      <div
        className={styles.shell}
        data-collapsed={collapsed}
      >
        <ProfileHeader
          username={viewer?.username ?? ""}
          avatarUrl={viewer?.avatarUrl}
          collapsed={collapsed}
          onToggle={toggleMenu}
        />
        {compact ? (
          <dialog
            ref={drawer}
            className={styles.drawer}
            aria-label="Меню профиля"
            onClose={() => setOpen(false)}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                const bounds = event.currentTarget.getBoundingClientRect();
                if (event.clientX > bounds.right) drawer.current?.close();
              }
            }}
          >
            <div className={styles.drawerHeading}>
              <span>Личный кабинет</span>
              <button
                type="button"
                aria-label="Закрыть меню"
                autoFocus
                onClick={() => drawer.current?.close()}
              >
                ×
              </button>
            </div>
            {navigation}
          </dialog>
        ) : (
          navigation
        )}

        <main className={styles.content}>{children}</main>
      </div>
      <Footer />
    </>
  );
}
