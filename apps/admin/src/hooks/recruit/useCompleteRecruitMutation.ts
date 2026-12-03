import { hasErrorCode } from "@ject/api-client";
import { showDialog } from "@ject/ui/dialog";
import { useMutation } from "@tanstack/react-query";

import { applyQueries } from "@/apis/apply/queries";
import { queryClient } from "@/apis/queryClient";
import { recruitApi } from "@/apis/recruit/api";
import { recruitQueries } from "@/apis/recruit/queries";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

async function invalidateAppliesAndRecruits() {
  await Promise.all([
    queryClient.cancelQueries({ queryKey: applyQueries.all() }),
    queryClient.cancelQueries({ queryKey: recruitQueries.all() }),
  ]);
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: applyQueries.all() }),
    queryClient.invalidateQueries({ queryKey: recruitQueries.all() }),
  ]);
}

export function useCompleteRecruitMutation() {
  return useMutation({
    mutationFn: recruitApi.completeRecruit,
    // 예비 합격자가 불합격으로 바뀌고 공고 상태도 바뀌므로 지원서와 공고 쿼리를 모두 무효화한다.
    onSuccess: async () => {
      // 확정 다이얼로그를 그대로 교체하도록 무효화를 기다리기 전에 띄운다.
      void showDialog(DIALOG_CONTENT.recruitCompleted);
      await invalidateAppliesAndRecruits();
    },
    onError: async (error) => {
      // 확정 다이얼로그를 띄운 뒤 다른 관리자가 지원서를 검토 중으로 바꾼 경우다.
      if (hasErrorCode(error, "RECRUIT-10")) {
        void showDialog(DIALOG_CONTENT.undecidedAppliesRemain);
        await invalidateAppliesAndRecruits();
        return;
      }
      if (hasErrorCode(error, "RECRUIT-11")) {
        showToast(TOAST_CONTENT.registerMembersFailed);
        return;
      }
      if (hasErrorCode(error, "RECRUIT-12")) {
        await invalidateAppliesAndRecruits();
        showToast(TOAST_CONTENT.recruitAlreadyCompleted);
        return;
      }
      showToast(TOAST_CONTENT.completeRecruitFailed);
    },
  });
}
