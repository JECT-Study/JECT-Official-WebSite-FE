import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { memberApi } from "@/apis/member/api";
import { memberQueries } from "@/apis/member/queries";
import { queryClient } from "@/apis/queryClient";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

export function useCreateSupportersMemberMutation() {
  return useMutation({
    mutationFn: memberApi.createSupportersMember,
    onSuccess: async () => {
      const queryKey = memberQueries.all();
      await queryClient.cancelQueries({ queryKey });
      await queryClient.invalidateQueries({ queryKey });
      showToast(TOAST_CONTENT.supportersMemberCreated);
    },
    onError: (error) => {
      if (hasErrorCode(error, "MEMBER-13")) {
        showToast(TOAST_CONTENT.supportersActivityAlreadyActive);
        return;
      }
      showToast(TOAST_CONTENT.createMemberFailed);
    },
  });
}
