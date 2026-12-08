import { QueryCache, QueryClient } from "@tanstack/react-query";

import type { ToastContent } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

declare module "@tanstack/react-query" {
  interface Register {
    queryMeta: {
      /** 이미 불러온 데이터가 있을 때 조회에 실패하면 표시한다. 다음 페이지 조회 실패도 포함한다. */
      refetchErrorToast?: ToastContent;
    };
  }
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (_error, query) => {
      const toast = query.meta?.refetchErrorToast;
      if (toast && query.state.data !== undefined && query.isActive()) showToast(toast);
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1m
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
