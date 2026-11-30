import { hashKey, useMutation } from "@tanstack/react-query";

import { applyApi } from "@/apis/apply/api";
import { applyQueries } from "@/apis/apply/queries";
import { queryClient } from "@/apis/queryClient";
import { recruitQueries } from "@/apis/recruit/queries";
import { TOAST_CONTENT } from "@/constants/toast";
import { hasErrorCode } from "@/errors/hasErrorCode";
import { showToast } from "@/utils/showToast";

export function useDeleteApplyMutation() {
  return useMutation({
    mutationFn: applyApi.deleteApply,
    onSuccess: async (_, applyId) => {
      const queryKey = applyQueries.all();
      const deletedDetailHash = hashKey(applyQueries.detail(applyId).queryKey);
      await queryClient.cancelQueries({ queryKey });
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey,
          // 드로어가 닫히기 전이라 삭제한 지원서의 상세가 활성 상태이므로, 재조회해 APPLY-1이 나지 않게 제외한다.
          predicate: (query) => query.queryHash !== deletedDetailHash,
        }),
        queryClient.invalidateQueries({ queryKey: recruitQueries.all() }),
      ]);
      showToast(TOAST_CONTENT.applyDeleted);
    },
    onError: (error) => {
      if (hasErrorCode(error, "APPLY-1")) {
        showToast(TOAST_CONTENT.applyAlreadyDeleted);
        return;
      }
      if (hasErrorCode(error, "RECRUIT-12")) {
        showToast(TOAST_CONTENT.deleteConfirmedAppliesNotAllowed);
        return;
      }
      showToast(TOAST_CONTENT.deleteAppliesFailed);
    },
  });
}
