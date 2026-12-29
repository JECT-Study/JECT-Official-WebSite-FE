import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { accountApi } from "@/apis/account/api";
import { accountMutationKeys, accountQueries } from "@/apis/account/queries";
import { queryClient } from "@/apis/queryClient";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

function getDeactivateErrorToast(error: Error) {
  if (hasErrorCode(error, "GLOBAL-7")) return TOAST_CONTENT.accountActionForbidden;
  if (hasErrorCode(error, "ADMIN-1")) return TOAST_CONTENT.deactivateIncludesNotFoundAccounts;
  if (hasErrorCode(error, "ADMIN-10")) return TOAST_CONTENT.deactivateSelfNotAllowed;
  return TOAST_CONTENT.deactivateFailed;
}

async function refetchAccounts() {
  const queryKey = accountQueries.all();
  await queryClient.cancelQueries({ queryKey });
  await queryClient.invalidateQueries({ queryKey });
}

export function useDeactivateAccountsMutation() {
  return useMutation({
    mutationKey: accountMutationKeys.deactivate(),
    mutationFn: accountApi.deactivateAccounts,
    onSuccess: async () => {
      await refetchAccounts();
      showToast(TOAST_CONTENT.accountsDeactivated);
    },
    onError: async (error) => {
      if (hasErrorCode(error, "ADMIN-1")) await refetchAccounts();
      showToast(getDeactivateErrorToast(error));
    },
  });
}
