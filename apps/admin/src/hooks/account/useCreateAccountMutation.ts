import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { accountApi } from "@/apis/account/api";
import { accountQueries } from "@/apis/account/queries";
import { queryClient } from "@/apis/queryClient";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

/** 중복 이메일(ADMIN-8)은 입력창 아래에 안내하므로 토스트를 띄우지 않는다. */
export function useCreateAccountMutation() {
  return useMutation({
    mutationFn: accountApi.createAccount,
    onSuccess: async () => {
      const queryKey = accountQueries.lists();
      await queryClient.cancelQueries({ queryKey });
      await queryClient.invalidateQueries({ queryKey });
      showToast(TOAST_CONTENT.accountCreated);
    },
    onError: (error) => {
      if (hasErrorCode(error, "ADMIN-8")) return;
      if (hasErrorCode(error, "GLOBAL-7")) {
        showToast(TOAST_CONTENT.accountActionForbidden);
        return;
      }
      showToast(TOAST_CONTENT.createAccountFailed);
    },
  });
}
