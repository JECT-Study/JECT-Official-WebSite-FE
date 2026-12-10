import { createBrowserRouter } from "react-router-dom";

import { GuestRoute } from "@/components/auth/guest-route/GuestRoute";
import { ProtectedRoute } from "@/components/auth/protected-route/ProtectedRoute";
import { RootLayout } from "@/components/layout/RootLayout";
import { ROUTES } from "@/constants/routes";
import AccountsPage from "@/pages/AccountsPage";
import DraftAppliesPage from "@/pages/DraftAppliesPage";
import DraftRecruitAppliesPage from "@/pages/DraftRecruitAppliesPage";
import ErrorPage from "@/pages/ErrorPage";
import HomePage from "@/pages/HomePage";
import LoginPage from "@/pages/LoginPage";
import NotFoundPage from "@/pages/NotFoundPage";
import SubmittedAppliesPage from "@/pages/SubmittedAppliesPage";
import SubmittedRecruitAppliesPage from "@/pages/SubmittedRecruitAppliesPage";

export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      {
        path: ROUTES.login,
        element: (
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        ),
      },
      {
        element: (
          <ProtectedRoute>
            <RootLayout />
          </ProtectedRoute>
        ),
        children: [
          { path: ROUTES.home, element: <HomePage /> },
          { path: ROUTES.submittedApplies, element: <SubmittedAppliesPage /> },
          { path: ROUTES.draftApplies, element: <DraftAppliesPage /> },
          { path: ROUTES.accounts, element: <AccountsPage /> },
          { path: ROUTES.submittedRecruitApplies, element: <SubmittedRecruitAppliesPage /> },
          { path: ROUTES.draftRecruitApplies, element: <DraftRecruitAppliesPage /> },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
