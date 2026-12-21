import { createBrowserRouter, Navigate } from "react-router-dom";
import MainLayout from "@/app/layouts/MainLayout.tsx";
import { LoginPage } from "@/pages/Login";
import { RegisterPage } from "@/pages/Register";
import { DetailedCollectionPage, DetailedQuestionPage } from "@/pages/DetailedPage";
import { NotFoundPage } from "@/pages/NotFound";
import { CollectionsPage } from "@/pages/Collections";
import { QuizPage, QuizQuestionsPage, QuizStatisticPage } from "@/pages/Quiz";
import AuthLayout from "@/app/layouts/AuthLayout/AuthLayout.tsx";
import { QuestionsPage } from "@/pages/Questions";
import { ForgotPasswordPage } from "@/pages/ForgotPassword";
import RequireAuth from "@/app/router/RequireAuth.tsx";
import RequireAdmin from "@/app/router/RequireAdmin";
import ForbiddenPage from "@/pages/Forbidden";
import AdminSpecializationsPage from "@/pages/AdminSpecializations";
import AdminSpecializationPage from "@/pages/AdminSpecialization";
import AdminSpecializationCreatePage from "@/pages/AdminSpecializationCreate";
import ProfilePage from "@/pages/Profile/ui/ProfilePage.tsx";
import ProfileEditPage from "@/pages/Profile/ui/ProfileEditPage";
import { ROUTES } from "@/shared/config/routes.ts";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: (
          <Navigate
            to="/collections"
            replace
          />
        ),
      },
      {
        path: ROUTES.questions,
        element: <QuestionsPage />,
      },
      {
        path: ROUTES.question,
        element: <DetailedQuestionPage />,
      },
      {
        path: "/Collections",
        element: <CollectionsPage />,
      },
      {
        path: "/Collections/:collectionId",
        element: <DetailedCollectionPage />,
      },
      {
        path: ROUTES.collectionQuestion,
        element: <DetailedQuestionPage />,
      },
      {
        path: "/quiz",
        element: <QuizPage />,
      },
      {
        path: "/quiz/Questions",
        element: <QuizQuestionsPage />,
      },
      {
        path: "/quiz/statistic",
        element: <QuizStatisticPage />,
      },
      {
        path: ROUTES.forbidden,
        element: <ForbiddenPage />,
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        path: ROUTES.admin,
        element: <RequireAdmin />,
        children: [
          {
            element: <MainLayout />,
            children: [
              { index: true, element: <Navigate to={ROUTES.adminSpecializations} replace /> },
              { path: ROUTES.adminSpecializations, element: <AdminSpecializationsPage /> },
              { path: ROUTES.adminSpecializationCreate, element: <AdminSpecializationCreatePage /> },
              { path: ROUTES.adminSpecialization, element: <AdminSpecializationPage /> },
            ],
          },
        ],
      },
      { path: ROUTES.profileEdit, element: <ProfileEditPage /> },
      {
        path: "/profile/:userId?",
        element: <ProfilePage />,
      },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      {
        path: ROUTES.login,
        element: <LoginPage />,
      },
      {
        path: ROUTES.register,
        element: <RegisterPage />,
      },
      {
        path: ROUTES.forgotPassword,
        element: <ForgotPasswordPage />,
      },
    ],
  },
]);
