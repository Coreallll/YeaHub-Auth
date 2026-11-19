import styles from "@/pages/DetailedPage/DetailedPage.module.css";
import arrowLeft from "@/shared/assets/icons/arrowLeft.svg";
import arrowRight from "@/shared/assets/icons/arrowRight.svg";
import { useNavigate } from "react-router-dom";

interface DetailedQuestionPageNavigateProps {
  prevTo: string | null;
  nextTo: string | null;
  navigationState?: unknown;
}

export default function DetailedQuestionPageNavigate({
  prevTo,
  nextTo,
  navigationState,
}: DetailedQuestionPageNavigateProps) {
  const navigate = useNavigate();
  const isPrevDisabled = prevTo === null;
  const isNextDisabled = nextTo === null;

  return (
    <div className={styles.shadowWrapper}>
      <div className={styles.buttonsFlex}>
        <button
          disabled={isPrevDisabled}
          className={`${styles.pageNavBtn} ${isPrevDisabled && styles.disabled}`}
          onClick={() => {
            if (prevTo !== null) navigate(prevTo, { state: navigationState });
          }}
        >
          <img
            src={arrowLeft}
            alt="Стрелка влево"
          />
          Предыдущий
        </button>
        <button
          disabled={isNextDisabled}
          className={`${styles.pageNavBtn} ${isNextDisabled && styles.disabled}`}
          onClick={() => {
            if (nextTo !== null) navigate(nextTo, { state: navigationState });
          }}
        >
          Следующий
          <img
            src={arrowRight}
            alt="Стрелка вправо"
          />
        </button>
      </div>
    </div>
  );
}
