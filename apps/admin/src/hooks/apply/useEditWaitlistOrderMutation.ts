import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { applyApi } from "@/apis/apply/api";
import { applyQueries } from "@/apis/apply/queries";
import { queryClient } from "@/apis/queryClient";
import { recruitQueries } from "@/apis/recruit/queries";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

export function useEditWaitlistOrderMutation() {
  return useMutation({
    mutationFn: applyApi.editWaitlistOrder,
    // 목록의 예비 번호와 예비번호 조정 목록이 함께 바뀌므로 지원서 쿼리를 모두 무효화한다.
    onSuccess: async () => {
      const queryKey = applyQueries.all();
      await queryClient.cancelQueries({ queryKey });
      await queryClient.invalidateQueries({ queryKey });
      showToast(TOAST_CONTENT.waitlistOrderEdited);
    },
    onError: async (error) => {
      // 다른 관리자가 합격 여부를 바꾸거나 지원서를 삭제한 경우 공고 목록의 인원수도 함께 무효화한다.
      if (hasErrorCode(error, "APPLY-17")) {
        const queryKey = applyQueries.all();
        await queryClient.cancelQueries({ queryKey });
        await Promise.all([
          queryClient.invalidateQueries({ queryKey }),
          queryClient.invalidateQueries({ queryKey: recruitQueries.all() }),
        ]);
        showToast(TOAST_CONTENT.waitlistOrderOutdated);
        return;
      }
      if (hasErrorCode(error, "RECRUIT-12")) {
        showToast(TOAST_CONTENT.updateConfirmedAppliesNotAllowed);
        return;
      }
      showToast(TOAST_CONTENT.editWaitlistOrderFailed);
    },
  });
}
