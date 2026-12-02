import { Link } from "react-router-dom";
import logo from "@/shared/assets/images/logo.svg";
import wordmark from "@/shared/assets/images/logoText.svg";
import styles from "./ProfileShell.module.css";

interface ProfileHeaderProps {
  collapsed: boolean;
  onToggle: () => void;
  username: string;
  avatarUrl?: string | undefined;
}

export default function ProfileHeader({ collapsed, onToggle, username, avatarUrl }: ProfileHeaderProps) {
  const toggleLabel = collapsed ? "Развернуть меню" : "Свернуть меню";

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <Link
          to="/"
          aria-label="Yeahub — на главную"
          className={styles.logo}
        >
          <img
            src={logo}
            alt=""
            width="33"
            height="33"
          />
          <img
            className={styles.wordmark}
            src={wordmark}
            alt=""
            width="99"
            height="32"
          />
        </Link>
        <button
          type="button"
          onClick={onToggle}
          className={styles.toggle}
          aria-expanded={!collapsed}
          aria-controls="profile-navigation"
          aria-label={toggleLabel}
          title={toggleLabel}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <rect
              x="2"
              y="2"
              width="20"
              height="20"
              rx="5"
            />
            <path d="M17 12H7m4-4-4 4 4 4" />
          </svg>
        </button>
      </div>
      <span
        className={styles.avatar}
        aria-label={username || "Мой профиль"}
        title={username}
      >
        {avatarUrl ? <img src={avatarUrl} alt="" /> : Array.from(username.trim())[0]?.toLocaleUpperCase("ru") || "Я"}
      </span>
    </header>
  );
}
