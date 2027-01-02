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
import MailSendPage from "@/pages/MailSendPage";
import MailTemplatesPage from "@/pages/MailTemplatesPage";
import MakersMembersPage from "@/pages/MakersMembersPage";
import MembersPage from "@/pages/MembersPage";
import NotFoundPage from "@/pages/NotFoundPage";
import SubmittedAppliesPage from "@/pages/SubmittedAppliesPage";
import SubmittedRecruitAppliesPage from "@/pages/SubmittedRecruitAppliesPage";
import SupportersMembersPage from "@/pages/SupportersMembersPage";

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
          { path: ROUTES.members, element: <MembersPage /> },
          { path: ROUTES.makersMembers, element: <MakersMembersPage /> },
          { path: ROUTES.supportersMembers, element: <SupportersMembersPage /> },
          { path: ROUTES.mailTemplates, element: <MailTemplatesPage /> },
          { path: ROUTES.mailSend, element: <MailSendPage /> },
          { path: ROUTES.accounts, element: <AccountsPage /> },
          { path: ROUTES.submittedRecruitApplies, element: <SubmittedRecruitAppliesPage /> },
          { path: ROUTES.draftRecruitApplies, element: <DraftRecruitAppliesPage /> },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
