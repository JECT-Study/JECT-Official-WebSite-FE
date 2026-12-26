import { useEffect } from "react";

import { invalidateDeletedApply } from "./invalidateDeletedApply";

export function useInvalidateListsOnApplyUnavailable(
  applyId: number,
  isUnavailable: boolean,
  errorUpdatedAt: number
) {
  useEffect(() => {
    if (!isUnavailable) return;

    void invalidateDeletedApply(applyId);
  }, [applyId, isUnavailable, errorUpdatedAt]);
}
