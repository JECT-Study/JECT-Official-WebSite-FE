import { createApiClient } from "@ject/api-client";
import { createRefreshMiddleware } from "@ject/api-client/auth";
import type { paths } from "@ject/api-types/admin";
import type { paths as CorePaths } from "@ject/api-types/core";

import { ROUTES, routeTo } from "@/constants/routes";
import { useAuthStore } from "@/stores/authStore";

function handleRefreshFailure() {
  useAuthStore.getState().logout();

  const { pathname, search } = window.location;
  // 전체 새로고침으로 이전 세션의 쿼리 캐시도 함께 비운다.
  if (pathname !== ROUTES.login) window.location.replace(routeTo.login(pathname + search));
}

export const httpClient = createApiClient<paths>({ baseUrl: "", credentials: "include" });

httpClient.use(createRefreshMiddleware({ onRefreshFailure: handleRefreshFailure }));

/**
 * 백오피스 스펙에 없는 공식 홈페이지 API를 호출할 때 사용한다.
 * 토큰 재발급을 처리하지 않으므로 인증이 필요 없는 조회에만 사용한다.
 */
export const coreHttpClient = createApiClient<CorePaths>({ baseUrl: "" });
