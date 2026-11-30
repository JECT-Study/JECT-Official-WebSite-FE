import { useMutation } from "@tanstack/react-query";

import { applyApi } from "@/apis/apply/api";
import { TOAST_CONTENT } from "@/constants/toast";
import { hasErrorCode } from "@/errors/hasErrorCode";
import { showToast } from "@/utils/showToast";

import { invalidateDeletedApply } from "./invalidateDeletedApply";

export function useDeleteApplyMutation() {
  return useMutation({
    mutationFn: applyApi.deleteApply,
    onSuccess: async (_, applyId) => {
      await invalidateDeletedApply(applyId);
      showToast(TOAST_CONTENT.applyDeleted);
    },
    onError: async (error, applyId) => {
      if (hasErrorCode(error, "APPLY-1")) {
        await invalidateDeletedApply(applyId);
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
