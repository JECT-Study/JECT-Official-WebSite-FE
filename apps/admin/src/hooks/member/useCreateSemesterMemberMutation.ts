import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { memberApi } from "@/apis/member/api";
import { memberQueries } from "@/apis/member/queries";
import { queryClient } from "@/apis/queryClient";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

export function useCreateSemesterMemberMutation() {
  return useMutation({
    mutationFn: memberApi.createSemesterMember,
    onSuccess: async () => {
      const queryKey = memberQueries.all();
      await queryClient.cancelQueries({ queryKey });
      await queryClient.invalidateQueries({ queryKey });
      showToast(TOAST_CONTENT.semesterMemberCreated);
    },
    onError: (error) => {
      if (hasErrorCode(error, "MEMBER-6")) {
        showToast(TOAST_CONTENT.semesterActivityAlreadyExists);
        return;
      }
      showToast(TOAST_CONTENT.createMemberFailed);
    },
  });
}
