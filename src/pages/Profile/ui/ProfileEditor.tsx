import figmaIcon from "@/shared/assets/icons/socialsIcons/figma.svg";
import { useEffect, useState, type FormEvent } from "react";
import { useGetSkillsQuery } from "@/features/Filters/api/skillsApi";
import {
  useUpdateProfileUserMutation,
  useUpdateProfessionalProfileMutation,
  type ProfileUser,
  type ProfessionalProfile,
  type ProfileChanges,
} from "../api/profileApi";
import styles from "./ProfilePage.module.css";
import { platformCodes, readSocialLinks, safeLink, storeSocialLinks } from "../model/socialLinks";
import { SocialFields } from "./SocialLinks";

export type ProfileSection = "identity" | "about" | "skills";

interface Props {
  section: ProfileSection;
  user: ProfileUser;
  profile: ProfessionalProfile | undefined;
  onClose: () => void;
  onNext?: () => void;
  onBack?: () => void;
  account?: { email: string; phone: string; specialization: string };
}

export function EditButton({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      className={styles.edit}
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m3 16 13-13a1.5 1.5 0 0 1 2 0l3 3a1.5 1.5 0 0 1 0 2L8 21H3zM13.5 5.5l5 5M8 21h13" />
      </svg>
    </button>
  );
}

export default function ProfileEditor({
  section,
  user,
  profile,
  onClose,
  onNext,
  onBack,
  account,
}: Props) {
  const [saveUser, userRequest] = useUpdateProfileUserMutation();
  const [saveProfile, profileRequest] = useUpdateProfessionalProfileMutation();
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState<File>();
  const [preview, setPreview] = useState("");
  const [reading, setReading] = useState(false);
  const linkKey = profile?.id ?? user.id;
  const [links] = useState(() => readSocialLinks(linkKey, profile?.socialNetwork));
  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function choosePhoto(file?: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Выберите JPG или PNG размером до 5 МБ.");
      return;
    }
    setError("");
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  }
  const catalog = useGetSkillsQuery({}, { skip: section !== "skills" });
  const savedSkills = profile?.profileSkills ?? [];
  const [selected, setSelected] = useState(() => savedSkills.map((skill) => skill.id));
  const [description, setDescription] = useState(profile?.description ?? "");
  const options = new Map(savedSkills.map((skill) => [skill.id, skill]));
  for (const skill of catalog.currentData ?? []) options.set(skill.id, skill);
  const skillsUnavailable = section === "skills" && (!catalog.currentData || catalog.isError);
  const busy = reading || userRequest.isLoading || profileRequest.isLoading;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || skillsUnavailable) return;
    const values = new FormData(event.currentTarget);
    const field = (name: string) => String(values.get(name) ?? "").trim();
    setError("");
    try {
      if (onNext && section !== "identity") {
        onNext();
        return;
      }
      const changes: ProfileChanges = {};
      if (section === "identity" || account) {
        const username = field("username");
        if (!username) {
          setError("Введите имя.");
          return;
        }
        let avatarImage: string | undefined;
        const nextLinks = links.filter((link) => !values.has(`social-${link.code}`));
        let linksChanged = false;
        if (account) {
          for (const code of platformCodes) {
            if (!values.has(`social-${code}`)) continue;
            const title = field(`social-${code}`);
            if (title && !safeLink(title)) {
              setError("Укажите ссылку, которая начинается с https:// или http://.");
              return;
            }
            if (title) nextLinks.push({ code, title });
            if (title !== (links.find((link) => link.code === code)?.title ?? ""))
              linksChanged = true;
          }
        }
        if (onNext) {
          onNext();
          return;
        }
        if (photo) {
          setReading(true);
          avatarImage = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(photo);
          });
        }
        if (
          photo ||
          username !== user.username ||
          field("city") !== (user.city ?? "") ||
          field("country") !== (user.country ?? "")
        ) {
          await saveUser({
            id: user.id,
            body: {
              username,
              country: field("country"),
              city: field("city"),
              ...(avatarImage && { avatarImage }),
            },
          }).unwrap();
          setPhoto(undefined);
        }
        if (linksChanged) {
          if (profile && Array.isArray(profile.socialNetwork)) {
            changes.socialNetwork = nextLinks;
          } else {
            storeSocialLinks(linkKey, nextLinks);
          }
        }
      }
      if (profile) {
        if (
          (section === "about" || account) &&
          description.trim() !== (profile.description ?? "")
        ) {
          changes.description = description.trim();
        }
        if (
          (section === "skills" || account) &&
          (selected.length !== savedSkills.length ||
            savedSkills.some((skill) => !selected.includes(skill.id)))
        ) {
          changes.profileSkills = selected.map(String);
        }
        if (Object.keys(changes).length)
          await saveProfile({ id: profile.id, body: changes }).unwrap();
      }
      onClose();
    } catch {
      setError("Не удалось сохранить изменения. Попробуйте ещё раз.");
    } finally {
      setReading(false);
    }
  }

  return (
    <form
      className={styles.form}
      onSubmit={submit}
    >
      <fieldset disabled={busy}>
        {(section === "identity" || account) && (
          <div
            hidden={section !== "identity"}
            className={styles.identityStep}
          >
            <section className={account ? styles.identityRows : undefined}>
              {account && (
                <section className={styles.identityRow}>
                  <header>
                    <h2>Фото профиля</h2>
                    <p>Это фото отображается в вашем профиле.</p>
                  </header>
                  <div className={styles.photoRow}>
                    <div className={styles.photoPreview}>
                      {user.avatarUrl || (photo && preview) ? (
                        <img
                          src={photo && preview ? preview : user.avatarUrl}
                          alt="Фото профиля"
                        />
                      ) : (
                        <span aria-hidden="true">{Array.from(user.username)[0]}</span>
                      )}
                      {photo && (
                        <button
                          type="button"
                          onClick={() => setPhoto(undefined)}
                        >
                          Отменить замену фото
                        </button>
                      )}
                    </div>
                    <label
                      className={styles.upload}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (!busy) choosePhoto(e.dataTransfer.files[0]);
                      }}
                    >
                      <svg
                        width="32"
                        height="32"
                        viewBox="0 0 32 32"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="m3 19 5-4q2-2 4 0l6 6q1 1 3 0l2-1q2-1 4 1l2 2q0 6-7 6H10q-7 0-7-7z"
                          fill="var(--purple500)"
                        />
                        <rect
                          x="2"
                          y="2"
                          width="28"
                          height="28"
                          rx="8"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <circle
                          cx="22"
                          cy="10"
                          r="3"
                          fill="currentColor"
                        />
                      </svg>
                      Выберите или перетащите фотографию
                      <small>JPG или PNG, до 5 МБ</small>
                      <input
                        type="file"
                        accept="image/jpeg,image/png"
                        aria-label="Выбрать фото профиля"
                        onChange={(e) => {
                          choosePhoto(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                </section>
              )}
              <section className={account ? styles.identityRow : undefined}>
                {account && (
                  <header>
                    <h2>Персональная информация</h2>
                    <p>Укажите никнейм и место проживания.</p>
                  </header>
                )}
                <div className={styles.personalFields}>
                  <label>
                    Никнейм *
                    <input
                      name="username"
                      required
                      defaultValue={user.username}
                      autoFocus={!account}
                    />
                  </label>
                  {account && (
                    <>
                      <label>
                        IT-специальность
                        <input
                          readOnly
                          value={account.specialization}
                        />
                      </label>
                      <label>
                        Номер для связи
                        <input
                          readOnly
                          value={account.phone || "Не указан"}
                        />
                      </label>
                      <label>
                        Email для связи
                        <input
                          readOnly
                          value={account.email}
                        />
                      </label>
                    </>
                  )}
                  <label>
                    Город
                    <input
                      name="city"
                      defaultValue={user.city ?? ""}
                    />
                  </label>
                  <label>
                    Страна
                    <input
                      name="country"
                      defaultValue={user.country ?? ""}
                    />
                  </label>
                </div>
              </section>
              {account && (
                <SocialFields
                  links={links}
                  local={!Array.isArray(profile?.socialNetwork)}
                />
              )}
            </section>
          </div>
        )}
        {section === "about" && (
          <section className={styles.descriptionField}>
            <textarea
              name="description"
              aria-label="Обо мне"
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <span>{description.length}/1000</span>
          </section>
        )}
        {section === "skills" && (
          <>
            {catalog.isError ? (
              <p role="alert">
                Не удалось загрузить навыки.{" "}
                <button
                  type="button"
                  onClick={() => catalog.refetch()}
                >
                  Повторить
                </button>
              </p>
            ) : !catalog.currentData ? (
              <p>Загружаем навыки…</p>
            ) : (
              <label className={styles.skillPicker}>
                Навык
                <select
                  value=""
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    if (options.has(id) && !selected.includes(id)) setSelected([...selected, id]);
                  }}
                >
                  <option
                    value=""
                    disabled
                  >
                    Выбери навык из списка
                  </option>
                  {Array.from(options.values())
                    .filter((skill) => !selected.includes(skill.id))
                    .map((skill) => (
                      <option
                        key={skill.id}
                        value={skill.id}
                      >
                        {skill.title}
                      </option>
                    ))}
                </select>
              </label>
            )}
            <section>
              <h3>Выбранные навыки</h3>
              <ul className={styles.chips}>
                {selected.map((id) => {
                  const skill = options.get(id);
                  if (!skill) return null;
                  const src = skill.title.toLowerCase() === "figma" ? figmaIcon : skill.imageSrc;
                  return (
                    <li key={id}>
                      {src ? (
                        <img
                          src={src}
                          width="20"
                          height="20"
                          alt=""
                        />
                      ) : (
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 20 20"
                          fill="none"
                          stroke="currentColor"
                          aria-hidden="true"
                        >
                          <path d="m3 6 7-4 7 4v8l-7 4-7-4zM3 6l7 4 7-4m-7 4v8" />
                        </svg>
                      )}
                      {skill.title}
                      <button
                        type="button"
                        aria-label={`Удалить навык ${skill.title}`}
                        onClick={() => setSelected(selected.filter((value) => value !== id))}
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 20 20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          aria-hidden="true"
                        >
                          <circle
                            cx="10"
                            cy="10"
                            r="8.5"
                          />
                          <path d="m7.5 7.5 5 5m0-5-5 5" />
                        </svg>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <div className={account ? styles.nextActions : undefined}>
          {onBack && (
            <button
              type="button"
              onClick={() => {
                setError("");
                onBack();
              }}
            >
              Назад
            </button>
          )}
          <button
            type="submit"
            disabled={skillsUnavailable || (section === "about" && description.length > 1000)}
          >
            {busy ? "Сохраняем…" : onNext ? "Далее" : "Сохранить"}
            {onNext && (
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            )}
          </button>
          {!account && (
            <button
              type="button"
              onClick={onClose}
            >
              Отмена
            </button>
          )}
        </div>
      </fieldset>
    </form>
  );
}
