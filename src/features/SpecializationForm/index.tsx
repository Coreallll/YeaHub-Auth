import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, type To } from "react-router-dom";
import arrowBack from "@/shared/assets/icons/arrowPaginationBtn.svg";
import removeCircle from "@/shared/assets/icons/removeCircle.svg";
import OptionalIcon from "@/shared/ui/OptionalIcon";
import ImageField from "./ImageField";
import styles from "./SpecializationForm.module.css";

export interface SpecializationFormValues {
  title: string;
  description: string;
  image: string;
  skillIds: number[];
}

interface Props {
  back: To;
  skills: { id: number; title: string; imageSrc: string | null }[] | undefined;
  retrySkills: (() => void) | undefined;
  onSave: (
    values: SpecializationFormValues,
  ) => Promise<{ field: "title" | "root"; message: string } | undefined>;
}

export default function SpecializationForm({ back, skills, retrySkills, onSave }: Props) {
  const [reading, setReading] = useState(false);
  const [imageError, setImageError] = useState("");
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SpecializationFormValues>({
    defaultValues: { title: "", description: "", image: "", skillIds: [] },
  });
  const [image, ids, description] = useWatch({
    control,
    name: ["image", "skillIds", "description"],
  });
  const busy = reading || isSubmitting;
  const options = skills?.filter((skill) => !ids.includes(skill.id));

  async function submit(values: SpecializationFormValues) {
    if (reading || imageError) return;
    if (values.skillIds.some((id) => !skills?.some((skill) => skill.id === id))) {
      setError("root", { message: "Проверьте выбранные навыки." });
      return;
    }
    const error = await onSave(values);
    if (error) setError(error.field, { message: error.message }, { shouldFocus: true });
  }

  return (
    <form
      className={styles.page}
      onSubmit={handleSubmit(submit)}
    >
      <div className={styles.heading}>
        <Link to={back}>
          <img
            src={arrowBack}
            alt="Назад к списку специализаций"
          />
        </Link>
        <Link
          to={back}
          className={styles.cancel}
        >
          Отмена
        </Link>
        <button
          type="submit"
          disabled={busy || !!imageError}
        >
          {isSubmitting ? "Сохраняем…" : "Сохранить"}
        </button>
      </div>
      {errors.root && <p className={styles.error}>{errors.root.message}</p>}
      <fieldset
        className={styles.form}
        disabled={busy}
      >
        <h1>Специализация</h1>
        <div className={styles.row}>
          <div>
            <label htmlFor="title">Название специализации *</label>
            <p>Добавьте название специализации</p>
          </div>
          <div>
            <input
              id="title"
              type="text"
              placeholder="Введите название специализации"
              {...register("title", { validate: (v) => !!v.trim() || "Введите название." })}
            />
            {errors.title && <p className={styles.error}>{errors.title.message}</p>}
          </div>
        </div>
        <div className={styles.row}>
          <div>
            <h2>Картинка специализации</h2>
            <p>Добавьте картинку специализации</p>
          </div>
          <ImageField
            value={image}
            onChange={(value) => setValue("image", value)}
            onPending={setReading}
            disabled={busy}
            error={imageError}
            setError={setImageError}
          />
        </div>
        <div className={styles.row}>
          <div>
            <label htmlFor="skill">Навыки</label>
            <p>Добавьте навыки в соответствии со специализацией</p>
          </div>
          <div>
            {retrySkills ? (
              <button
                type="button"
                className={styles.retry}
                onClick={retrySkills}
              >
                Загрузить навыки ещё раз
              </button>
            ) : (
              <select
                id="skill"
                disabled={!options?.length}
                value=""
                onChange={(event) => setValue("skillIds", [...ids, Number(event.target.value)])}
              >
                <option
                  disabled
                  value=""
                >
                  {!options
                    ? "Загрузка…"
                    : options.length
                      ? "Выбери навык из списка"
                      : "Нет доступных навыков"}
                </option>
                {options?.map((skill) => (
                  <option
                    key={skill.id}
                    value={skill.id}
                  >
                    {skill.title}
                  </option>
                ))}
              </select>
            )}
            {ids.length > 0 && (
              <>
                <p className={styles.chipTitle}>Выбранные навыки</p>
                <div className={styles.chips}>
                  {ids.map((id) => {
                    const skill = skills?.find((item) => item.id === id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          setValue(
                            "skillIds",
                            ids.filter((value) => value !== id),
                          )
                        }
                      >
                        <OptionalIcon src={skill?.imageSrc ?? null} />
                        {skill?.title ?? id}
                        <img
                          src={removeCircle}
                          alt="Удалить"
                        />
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
        <label htmlFor="description">Описание специализации *</label>
        <p>Добавьте развёрнутое описание для специализации</p>
        <div className={styles.description}>
          <textarea
            id="description"
            maxLength={1000}
            placeholder="Развёрнутое описание для специализации"
            {...register("description", { validate: (v) => !!v.trim() || "Введите описание." })}
          />
          <span>{description.length}/1000</span>
        </div>
        {errors.description && <p className={styles.error}>{errors.description.message}</p>}
      </fieldset>
    </form>
  );
}
