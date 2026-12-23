import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { applyApi, type EditApplyRequest } from "@/apis/apply/api";
import { applyQueries } from "@/apis/apply/queries";
import type { ApplyDetail } from "@/apis/apply/schemas";
import { queryClient } from "@/apis/queryClient";
import { recruitQueries } from "@/apis/recruit/queries";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

import { invalidateDeletedApply } from "./invalidateDeletedApply";

interface EditApplyVariables {
  applyId: number;
  body: EditApplyRequest;
}

export function useEditApplyMutation() {
  return useMutation({
    mutationFn: ({ applyId, body }: EditApplyVariables) => applyApi.editApply(applyId, body),
    onSuccess: async (_, { applyId, body }) => {
      const queryKey = applyQueries.all();
      await queryClient.cancelQueries({ queryKey });

      const { deletePortfolioIds } = body;
      if (deletePortfolioIds?.length) {
        // 상세 재조회가 실패해도 삭제한 파일이 다시 표시되지 않도록 한다.
        queryClient.setQueriesData<ApplyDetail>(
          { queryKey: applyQueries.applyDetails(applyId) },
          (detail) => {
            if (!detail) return;
            return {
              ...detail,
              portfolios: detail.portfolios.filter(
                ({ portfolioId }) => !deletePortfolioIds.includes(portfolioId)
              ),
            };
          }
        );
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({ queryKey: recruitQueries.all() }),
      ]);
      showToast(TOAST_CONTENT.applyEdited);
    },
    onError: async (error, { applyId }) => {
      if (hasErrorCode(error, "APPLY-1")) {
        await invalidateDeletedApply(applyId);
        showToast(TOAST_CONTENT.applyAlreadyDeleted);
        return;
      }
      if (hasErrorCode(error, "RECRUIT-12")) {
        showToast(TOAST_CONTENT.updateConfirmedAppliesNotAllowed);
        return;
      }
      showToast(TOAST_CONTENT.editApplyFailed);
    },
  });
}
