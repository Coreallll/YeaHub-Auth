export const ROUTES = {
  profileEdit: "/profile/edit",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  questions: "/questions",
  question: "/questions/:questionId",
  collectionQuestion: "/collections/:collectionId/questions/:questionId",
} as const;

export function getQuestionPath(questionId: number, collectionId?: string): string {
  return collectionId
    ? `/collections/${encodeURIComponent(collectionId)}/questions/${questionId}`
    : `${ROUTES.questions}/${questionId}`;
}
