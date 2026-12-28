import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";

import { accountApi, type AccountListParams } from "./api";

export const accountQueries = {
  all: () => ["account"] as const,
  lists: () => [...accountQueries.all(), "list"] as const,
  list: (params: Omit<AccountListParams, "cursor">) =>
    infiniteQueryOptions({
      queryKey: [...accountQueries.lists(), params],
      queryFn: ({ pageParam }) => accountApi.getAccounts({ ...params, cursor: pageParam }),
      initialPageParam: undefined as number | undefined,
      getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.nextCursor : undefined),
    }),
  detail: (memberId: number) =>
    queryOptions({
      queryKey: [...accountQueries.all(), "detail", memberId],
      queryFn: () => accountApi.getAccount(memberId),
    }),
};

export const accountMutationKeys = {
  deactivate: () => [...accountQueries.all(), "deactivate"] as const,
};
