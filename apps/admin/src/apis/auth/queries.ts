import { queryOptions } from "@tanstack/react-query";

import { authApi } from "./api";

export const authQueries = {
  all: () => ["auth"] as const,
  info: () =>
    queryOptions({
      queryKey: [...authQueries.all(), "info"],
      queryFn: authApi.getAuthInfo,
      staleTime: Infinity,
      retry: false,
      retryOnMount: false,
      refetchOnReconnect: false,
    }),
};
