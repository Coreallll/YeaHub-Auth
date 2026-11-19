import { useLocation, useNavigate, useParams } from "react-router-dom";
import DetailedQuestionPageNavigate from "./DetailedQuestionPageNavigate.tsx";
import DetailedQuestionPageShortAnswer from "./DetailedQuestionPageShortAnswer.tsx";
import DetailedQuestionPageLongAnswer from "./DetailedQuestionPageLongAnswer.tsx";
import styles from "@/pages/DetailedPage/DetailedPage.module.css";
import DetailedQuestionPageSkeleton from "./DetailedQuestionPageSkeleton.tsx";
import arrowReturn from "@/shared/assets/icons/arrowReturn.svg";
import DetailedQuestionTitle from "./DetailedQuestionTitle.tsx";
import { useQuestionFilters } from "@/entities/question/model/useQuestionFilters";
import { useGetQuestionsQuery } from "@/pages/Questions/api/questionsApi.ts";
import { useGetQuestionByIdQuery } from "@/pages/DetailedPage/DetailedQuestionPage/api/questionByIdApi.ts";
import { useQuestionNav } from "@/entities/question/model/useQuestionsNav.ts";
import { DetailedQuestionPageSidebar } from "@/pages/DetailedPage/DetailedQuestionPage/DetailedQuestionPageSidebar";
import { getQuestionPath, ROUTES } from "@/shared/config/routes";

export default function DetailedQuestionPage() {
  const navigate = useNavigate();

  const filters = useQuestionFilters();
  const location = useLocation();
  const { collectionId, questionId } = useParams();
  const numericQuestionId = Number(questionId);
  const numericCollectionId = Number(collectionId);
  const isValidRoute =
    Number.isSafeInteger(numericQuestionId) &&
    numericQuestionId > 0 &&
    (collectionId === undefined ||
      (Number.isSafeInteger(numericCollectionId) && numericCollectionId > 0));

  const { currentData: allDetailedQuestions = [], isError: isNavigationError } =
    useGetQuestionsQuery(filters, { skip: !isValidRoute });

  const {
    currentData: question,
    isFetching: isQuestionLoading,
    isError: isQuestionError,
    error: questionError,
  } = useGetQuestionByIdQuery(numericQuestionId, { skip: !isValidRoute });
  const { prevQuestionId, nextQuestionId } = useQuestionNav(
    allDetailedQuestions,
    Number(questionId),
  );

  if (isQuestionLoading) {
    return <DetailedQuestionPageSkeleton />;
  }

  if (
    isQuestionError &&
    (!questionError || !("status" in questionError) || questionError.status !== 404)
  ) {
    return (
      <div
        className="mainWrapper"
        role="alert"
      >
        Не удалось загрузить вопрос.
      </div>
    );
  }

  if (!isValidRoute || !question) {
    return (
      <div className="wrapper">
        <div className="mainWrapper">
          <div>Вопрос не найден</div>
        </div>
      </div>
    );
  }

  return (
    <div className="wrapper">
      <button
        className={styles.returnBtn}
        onClick={() =>
          navigate(
            `${collectionId ? `/collections/${collectionId}` : ROUTES.questions}${location.search}`,
            { state: location.state },
          )
        }
      >
        <img
          src={arrowReturn}
          alt="Стрелка назад"
        />
        Назад
      </button>
      <div className="mainWrapper">
        <div className={styles.contentWrapper}>
          <DetailedQuestionTitle question={question} />
          <DetailedQuestionPageNavigate
            prevTo={
              isNavigationError || prevQuestionId === null
                ? null
                : `${getQuestionPath(prevQuestionId, collectionId)}${location.search}`
            }
            nextTo={
              isNavigationError || nextQuestionId === null
                ? null
                : `${getQuestionPath(nextQuestionId, collectionId)}${location.search}`
            }
            navigationState={location.state}
          />
          {isNavigationError && <p role="alert">Не удалось загрузить список соседних вопросов.</p>}
          <DetailedQuestionPageShortAnswer question={question} />
          <DetailedQuestionPageLongAnswer question={question} />
        </div>
        <DetailedQuestionPageSidebar
          question={question}
          isQuestionLoading={isQuestionLoading}
        />
      </div>
    </div>
  );
}
