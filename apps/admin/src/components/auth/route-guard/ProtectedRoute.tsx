import type { ReactNode } from "react";

import { useQuery } from "@tanstack/react-query";
import { Navigate, useLocation } from "react-router-dom";

import { authQueries } from "@/apis/auth/queries";
import { routeTo } from "@/constants/routes";

import { isUnauthenticatedError } from "./isUnauthenticatedError";

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { data, error } = useQuery(authQueries.info());
  const { pathname, search } = useLocation();

  if (isUnauthenticatedError(error)) {
    return <Navigate to={routeTo.login(pathname + search)} replace />;
  }
  if (data) return children;
  if (error) throw error;

  return null;
}
