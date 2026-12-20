import { useEffect } from "react";

import { applyQueries } from "@/apis/apply/queries";
import { queryClient } from "@/apis/queryClient";
import { recruitQueries } from "@/apis/recruit/queries";

export function useInvalidateListsOnApplyUnavailable(
  isUnavailable: boolean,
  errorUpdatedAt: number
) {
  useEffect(() => {
    if (!isUnavailable) return;

    void queryClient.invalidateQueries({ queryKey: applyQueries.lists() });
    void queryClient.invalidateQueries({ queryKey: recruitQueries.all() });
  }, [isUnavailable, errorUpdatedAt]);
}
