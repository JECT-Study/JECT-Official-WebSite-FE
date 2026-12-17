import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { accountApi, type EditAccountRequest } from "@/apis/account/api";
import { accountQueries } from "@/apis/account/queries";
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

// TODO: 로그인한 계정을 식별할 수 있게 되면 본인 계정의 유형과 상태는 편집 단계에서 막는다.
export function useEditAccountMutation() {
  return useMutation({
    mutationFn: ({ memberId, body }: EditAccountVariables) =>
      accountApi.editAccount(memberId, body),
    onSuccess: async () => {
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
