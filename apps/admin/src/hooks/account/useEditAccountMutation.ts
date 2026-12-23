import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { accountApi, type EditAccountRequest } from "@/apis/account/api";
import { accountQueries } from "@/apis/account/queries";
import { authQueries } from "@/apis/auth/queries";
import { queryClient } from "@/apis/queryClient";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

interface EditAccountVariables {
  memberId: number;
  body: EditAccountRequest;
}

function getEditAccountErrorToast(error: Error) {
  if (hasErrorCode(error, "GLOBAL-7")) return TOAST_CONTENT.accountActionForbidden;
  if (hasErrorCode(error, "ADMIN-1")) return TOAST_CONTENT.accountNotFound;
  if (hasErrorCode(error, "ADMIN-10")) return TOAST_CONTENT.deactivateSelfNotAllowed;
  if (hasErrorCode(error, "ADMIN-11")) return TOAST_CONTENT.changeOwnRoleNotAllowed;
  return TOAST_CONTENT.editAccountFailed;
}

async function refetchAccountLists() {
  const queryKey = accountQueries.lists();
  await queryClient.cancelQueries({ queryKey });
  await queryClient.invalidateQueries({ queryKey });
}

export function useEditAccountMutation() {
  return useMutation({
    mutationFn: ({ memberId, body }: EditAccountVariables) =>
      accountApi.editAccount(memberId, body),
    onSuccess: async (_, { memberId }) => {
      const queryKey = authQueries.info().queryKey;

      if (queryClient.getQueryData(queryKey)?.memberId === memberId) {
        void queryClient.invalidateQueries({ queryKey });
      }

      await refetchAccountLists();
      showToast(TOAST_CONTENT.accountEdited);
    },
    onError: async (error) => {
      if (hasErrorCode(error, "ADMIN-1")) {
        await refetchAccountLists();
      }
      showToast(getEditAccountErrorToast(error));
    },
  });
}
