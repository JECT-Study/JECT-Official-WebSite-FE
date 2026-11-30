import { useMutation } from "@tanstack/react-query";

import { applyApi, type EditApplyRequest } from "@/apis/apply/api";
import { applyQueries } from "@/apis/apply/queries";
import { queryClient } from "@/apis/queryClient";
import { recruitQueries } from "@/apis/recruit/queries";
import { TOAST_CONTENT } from "@/constants/toast";
import { hasErrorCode } from "@/errors/hasErrorCode";
import { showToast } from "@/utils/showToast";

import { invalidateDeletedApply } from "./invalidateDeletedApply";

interface EditApplyVariables {
  applyId: number;
  body: EditApplyRequest;
}

export function useEditApplyMutation() {
  return useMutation({
    mutationFn: ({ applyId, body }: EditApplyVariables) => applyApi.editApply(applyId, body),
    onSuccess: async () => {
      const queryKey = applyQueries.all();
      await queryClient.cancelQueries({ queryKey });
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
