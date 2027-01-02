import type { ReactNode } from "react";

import { ApiError } from "@ject/api-client";
import { useQuery } from "@tanstack/react-query";
import { Navigate, useSearchParams } from "react-router-dom";

import { authQueries } from "@/apis/auth/queries";
import { ROUTES, routeTo } from "@/constants/routes";

interface GuestRouteProps {
  children: ReactNode;
}

// redirect 값은 URL로 조작할 수 있으므로 같은 오리진의 경로만 허용한다.
function getRedirectPath(redirect: string | null) {
  if (!redirect || !URL.canParse(redirect, window.location.origin)) return routeTo.home();

  const url = new URL(redirect, window.location.origin);
  if (url.origin !== window.location.origin || url.pathname === ROUTES.login) {
    return routeTo.home();
  }

  return url.pathname + url.search + url.hash;
}

// ProtectedRoute와 기준이 다르면 두 라우트가 서로 리다이렉트를 반복한다.
function isUnauthenticatedError(error: Error) {
  return error instanceof ApiError && error.httpStatus < 500;
}

export function GuestRoute({ children }: GuestRouteProps) {
  const { data, error, isPending } = useQuery(authQueries.info());
  const [searchParams] = useSearchParams();

  if (isPending) return null;
  if (data && !(error && isUnauthenticatedError(error))) {
    return <Navigate to={getRedirectPath(searchParams.get("redirect"))} replace />;
  }

  return children;
}
