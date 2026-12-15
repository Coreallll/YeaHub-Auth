import { skipToken } from "@reduxjs/toolkit/query";
import { Link, useLocation, useParams } from "react-router-dom";
import { SpecializationImage, useGetSpecializationByIdQuery } from "@/entities/specialization";
import { useGetSkillsQuery } from "@/features/Filters/api/skillsApi";
import arrowBack from "@/shared/assets/icons/arrowPaginationBtn.svg";
import { ROUTES } from "@/shared/config/routes";
import OptionalIcon from "@/shared/ui/OptionalIcon";
import ExpandableText from "@/shared/ui/ExpandableText";
import styles from "./Specialization.module.css";

function SpecializationSkills({ id }: { id: number }) {
  const { currentData: skills, isError, refetch } = useGetSkillsQuery({ spec: String(id) });

  if (isError) {
    return (
      <>
        <p>Не удалось загрузить навыки.</p>
        <button type="button" className={styles.retry} onClick={refetch}>
          Повторить запрос
        </button>
      </>
    );
  }
  if (!skills) return <p>Загружаем навыки…</p>;
  if (!skills.length) return <p>Навыки пока не добавлены.</p>;

  return (
    <ul className={styles.skills}>
      {skills.map((skill) => (
        <li key={skill.id}>
          <OptionalIcon src={skill.imageSrc} />
          {skill.title}
        </li>
      ))}
    </ul>
  );
}

function SpecializationDetails({ id }: { id: string }) {
  const valid = /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
  const { currentData: item, error, refetch } = useGetSpecializationByIdQuery(
    valid ? Number(id) : skipToken,
  );

  if (!valid || (error && "status" in error && error.status === 404)) {
    return <h1 className={styles.card}>Специализация не найдена</h1>;
  }
  if (error) {
    return (
      <div className={styles.card}>
        <p>Не удалось загрузить специализацию.</p>
        <button type="button" className={styles.retry} onClick={refetch}>
          Повторить запрос
        </button>
      </div>
    );
  }
  if (!item) return <p className={styles.card}>Загружаем специализацию…</p>;

  return (
    <div className={styles.content}>
      <div className={styles.details}>
        <div className={`${styles.card} ${styles.summary}`}>
          <div className={styles.thumbnail}>
            <SpecializationImage item={item} />
          </div>
          <h1>{item.title}</h1>
        </div>
        <section className={styles.card}>
          <h2 className={styles.heading}>Описание специализации</h2>
          <ExpandableText
            key={item.id}
            text={item.description?.trim() || "Описание пока не добавлено."}
            buttonClassName={styles.expand}
          />
        </section>
      </div>
      <section className={styles.card}>
        <h2 className={styles.skillsHeading}>Навыки</h2>
        <SpecializationSkills id={item.id} />
      </section>
    </div>
  );
}

export default function AdminSpecializationPage() {
  const { id = "" } = useParams();
  const { search } = useLocation();

  return (
    <article className={styles.page}>
      <Link className={styles.back} to={{ pathname: ROUTES.adminSpecializations, search }}>
        <img src={arrowBack} alt="Назад к списку специализаций" width="28" height="28" />
      </Link>
      <SpecializationDetails id={id} />
    </article>
  );
}
