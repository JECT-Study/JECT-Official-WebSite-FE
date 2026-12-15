import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { memberApi } from "@/apis/member/api";
import { memberQueries } from "@/apis/member/queries";
import { queryClient } from "@/apis/queryClient";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

export function useCreateMakersMemberMutation() {
  return useMutation({
    mutationFn: memberApi.createMakersMember,
    onSuccess: async () => {
      const queryKey = memberQueries.all();
      await queryClient.cancelQueries({ queryKey });
      await queryClient.invalidateQueries({ queryKey });
      showToast(TOAST_CONTENT.makersMemberCreated);
    },
    onError: (error) => {
      if (hasErrorCode(error, "MEMBER-10")) {
        showToast(TOAST_CONTENT.makersActivityAlreadyActive);
        return;
      }
      showToast(TOAST_CONTENT.createMemberFailed);
    },
  });
}
