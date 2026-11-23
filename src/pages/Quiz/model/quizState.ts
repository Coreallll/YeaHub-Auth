import type { QuizState } from "./quizSlice";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isId(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function isIds(value: unknown): boolean {
  return Array.isArray(value) && value.every(isId);
}

function isQuiz(value: unknown): value is QuizState {
  if (!isRecord(value) || !isRecord(value.params)) return false;
  const { specialization, limit, complexity, skills } = value.params;
  if (!isId(specialization) || !isId(limit) || !isIds(complexity) || !isIds(skills)) return false;

  const { questions, answers, currentQuestionId } = value;
  if (!Array.isArray(questions) || !Array.isArray(answers)) return false;
  const ids = new Set<number>();
  for (const q of questions) {
    if (
      !isRecord(q) ||
      !isId(q.id) ||
      ids.has(q.id) ||
      typeof q.title !== "string" ||
      typeof q.shortAnswer !== "string" ||
      !(q.imageSrc === null || typeof q.imageSrc === "string")
    )
      return false;
    ids.add(q.id);
  }
  if (
    ids.size ? !isId(currentQuestionId) || !ids.has(currentQuestionId) : currentQuestionId !== null
  )
    return false;
  return answers.every(
    (a) =>
      isRecord(a) &&
      isId(a.questionId) &&
      ids.has(a.questionId) &&
      typeof a.questionTitle === "string" &&
      (a.answer === "KNOWN" || a.answer === "UNKNOWN"),
  );
}

export function loadQuizState(scope: string): QuizState | undefined {
  try {
    const saved = sessionStorage.getItem("quiz");
    if (!saved) return undefined;
    let record: unknown;
    try {
      record = JSON.parse(saved);
    } catch {
      sessionStorage.removeItem("quiz");
      return undefined;
    }
    if (isRecord(record) && record.scope === scope && isQuiz(record.quiz)) return record.quiz;
    sessionStorage.removeItem("quiz");
  } catch {
    return undefined;
  }
}

export function saveQuizState(scope: string, quiz: QuizState) {
  try {
    if (quiz.params) {
      sessionStorage.setItem("quiz", JSON.stringify({ scope, quiz }));
    } else {
      sessionStorage.removeItem("quiz");
    }
  } catch (error) {
    console.error("Не удалось сохранить состояние квиза", error);
  }
}
