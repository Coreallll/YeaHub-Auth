import { useState, type ReactNode } from "react";
import {
  platformCodes,
  platforms,
  safeLink,
  type Platform,
  type SocialLink,
} from "../model/socialLinks";
import styles from "./ProfilePage.module.css";

const marks: Record<Platform, ReactNode> = {
  instagram: (
    <>
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
      />
      <circle
        cx="12"
        cy="12"
        r="4"
      />
      <circle
        cx="17.5"
        cy="6.5"
        r="1"
        fill="currentColor"
      />
    </>
  ),
  dribbble: (
    <>
      <circle
        cx="12"
        cy="12"
        r="10"
      />
      <path d="M7 3q8 8 9 18M2 10q10 3 17-5M5 19q6-10 17-7" />
    </>
  ),
  threads: (
    <path d="M20 7C18 1 7 0 4.5 7.5 1 20 12 25 18.5 20c5-4 1-10-5-10-7.5 0-7 7-.8 6.4 5.4-.6 4.3-13-3.5-9.4" />
  ),
  pinterest: (
    <path
      fill="currentColor"
      stroke="none"
      d="M9 22c-.7-3.5.7-7.4 1.2-10-.9-2.3.2-5.2 2.2-5 2.4.3.6 4-.1 6-.8 3.2 3 4 4.8 1.5C21 9 17.7 4 12.2 4 6.6 4 4 9.6 6.5 13.4l-.5 2C1.1 14.5 1.8 7.7 5.5 4.4 11-1 22 2 21.5 10.8c-.4 7.3-7 10.2-10 6.7C11 20 10.2 21.3 9 22Z"
    />
  ),
  telegram: (
    <path
      d="m2 10 20-7-4 18-7-5 7-9-10 8z"
      fill="currentColor"
      stroke="none"
    />
  ),
  whatsapp: (
    <>
      <path d="M3 21l1.4-5A9 9 0 1 1 8 20z" />
      <path
        d="M8 7c-2 3 4 10 8 8l.5-2-3-1-1 1q-2-1-3-3l1-1-1.5-2z"
        fill="currentColor"
      />
    </>
  ),
  github: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 2a10 10 0 0 0-3 19.5v-2.6c-2.5.5-3.2-.9-3.6-1.6-.3-.6-.7-.9-1.3-1.2 1.3-.4 2 .6 2.5 1.2.6.7 1.5.8 2.5.4.1-.8.5-1.3.8-1.5-3.2-.4-5.7-1.4-5.7-5.5 0-1.2.5-2.3 1.3-3.1-.2-.8-.3-2 .2-3 1.3 0 2.6.8 3.3 1.2a12 12 0 0 1 6 0c.8-.5 2-1.2 3.4-1.2.5 1.2.4 2.3.1 3.1.9.9 1.3 1.9 1.3 3.1 0 4-2.5 5.1-5.7 5.4.6.5.9 1.3.9 2.3v3A10 10 0 0 0 12 2Z"
    />
  ),
  linkedin: "in",
  behance: "Bē",
  vk: "VK",
  twitter: "𝕏",
};

export function SocialIcons({ links }: { links: SocialLink[] }) {
  return (
    <div className={styles.socialIcons}>
      {platformCodes.map((code) => {
        const href = safeLink(links.find((link) => link.code === code)?.title ?? "");
        if (!href) return null;
        const mark = marks[code];
        return (
          <a
            key={code}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={platforms[code]}
            title={platforms[code]}
          >
            {typeof mark === "string" ? (
              mark
            ) : (
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                {mark}
              </svg>
            )}
          </a>
        );
      })}
    </div>
  );
}

export function SocialFields({ links, local }: { links: SocialLink[]; local: boolean }) {
  const [extra, setExtra] = useState<Platform[]>([]);
  const visible = platformCodes.filter(
    (code) =>
      !["pinterest", "threads"].includes(code) ||
      links.some((link) => link.code === code) ||
      extra.includes(code),
  );
  return (
    <section className={styles.identityRow}>
      <header>
        <h2>Личные ссылки</h2>
        <p>Поделитесь своими профилями в социальных сетях.</p>
        {local && <p>Ссылки сохраняются в этом браузере.</p>}
      </header>
      <div className={styles.socialFields}>
        <label>
          Платформа
          <select
            value=""
            onChange={(e) => {
              const code = e.target.value as Platform;
              setExtra((current) => [...current, code]);
              requestAnimationFrame(() => document.getElementById(`social-${code}`)?.focus());
            }}
          >
            <option value="">Instagram, Linkedin, Twitter, Behance, Github...</option>
            {platformCodes.map((code) => (
              <option
                key={code}
                value={code}
              >
                {platforms[code]}
              </option>
            ))}
          </select>
        </label>
        <div>
          {visible.map((code) => (
            <label key={code}>
              {platforms[code]}
              <input
                id={`social-${code}`}
                name={`social-${code}`}
                type="url"
                placeholder="Ссылка"
                defaultValue={links.find((link) => link.code === code)?.title ?? ""}
              />
            </label>
          ))}
        </div>
      </div>
    </section>
  );
}
