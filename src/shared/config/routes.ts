export const ROUTES = {
  admin: "/admin",
  adminSpecializations: "/admin/specializations",
  adminSpecializationCreate: "/admin/specializations/new",
  adminSpecialization: "/admin/specializations/:id",
  forbidden: "/403",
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
