import type { ReactNode } from "react";

import { ApiError } from "@ject/api-client";
import { useQuery } from "@tanstack/react-query";
import { Navigate, useLocation } from "react-router-dom";

import { authQueries } from "@/apis/auth/queries";
import { routeTo } from "@/constants/routes";

interface ProtectedRouteProps {
  children: ReactNode;
}

function isUnauthenticatedError(error: Error) {
  return error instanceof ApiError && error.httpStatus < 500;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { data, error } = useQuery(authQueries.info());
  const { pathname, search } = useLocation();

  if (error && isUnauthenticatedError(error)) {
    return <Navigate to={routeTo.login(pathname + search)} replace />;
  }
  if (data) return children;
  if (error) throw error;

  return null;
}
