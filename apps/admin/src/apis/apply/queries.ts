import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";

import {
  applyApi,
  type ApplyStatus,
  type DraftAppliesCondition,
  type SubmittedAppliesCondition,
} from "./api";

export const applyQueries = {
  all: () => ["apply"] as const,
  lists: () => [...applyQueries.all(), "list"] as const,
  submittedAppliesLists: () => [...applyQueries.lists(), "submitted"] as const,
  submittedApplies: (condition: Omit<SubmittedAppliesCondition, "cursor">) =>
    infiniteQueryOptions({
      queryKey: [...applyQueries.submittedAppliesLists(), condition],
      queryFn: ({ pageParam }) => applyApi.getSubmittedApplies({ ...condition, cursor: pageParam }),
      initialPageParam: undefined as number | undefined,
      getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.nextCursor : undefined),
    }),
  undecidedCount: (recruitId: number) =>
    queryOptions({
      queryKey: [...applyQueries.submittedAppliesLists(), "undecidedCount", recruitId],
      queryFn: async () => {
        const { totalCount } = await applyApi.getSubmittedApplies({
          recruitId,
          selectionResults: ["UNDECIDED"],
          size: 1,
        });
        return totalCount;
      },
    }),
  draftAppliesLists: () => [...applyQueries.lists(), "draft"] as const,
  draftApplies: (condition: Omit<DraftAppliesCondition, "cursor">) =>
    infiniteQueryOptions({
      queryKey: [...applyQueries.draftAppliesLists(), condition],
      queryFn: ({ pageParam }) => applyApi.getDraftApplies({ ...condition, cursor: pageParam }),
      initialPageParam: undefined as number | undefined,
      getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.nextCursor : undefined),
    }),
  details: () => [...applyQueries.all(), "detail"] as const,
  applyDetails: (applyId: number) => [...applyQueries.details(), applyId] as const,
  detail: (applyId: number, applyStatus?: ApplyStatus) =>
    queryOptions({
      queryKey: [...applyQueries.applyDetails(applyId), { applyStatus }],
      queryFn: () => applyApi.getApply(applyId, applyStatus),
    }),
  waitlistOrders: (recruitId: number) =>
    queryOptions({
      queryKey: [...applyQueries.all(), "waitlistOrders", recruitId],
      queryFn: () => applyApi.getWaitlistOrders(recruitId),
    }),
};

export const applyMutationKeys = {
  selectionActions: () => [...applyQueries.all(), "selectionAction"] as const,
  updateSelectionResults: () =>
    [...applyMutationKeys.selectionActions(), "updateSelectionResults"] as const,
  deleteApplies: () => [...applyMutationKeys.selectionActions(), "deleteApplies"] as const,
};
