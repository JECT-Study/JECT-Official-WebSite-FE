import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { type EditSupportersMemberRequest, memberApi } from "@/apis/member/api";
import { memberQueries } from "@/apis/member/queries";
import { queryClient } from "@/apis/queryClient";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

import { invalidateDeletedMember } from "./invalidateDeletedMember";

interface EditSupportersMemberVariables {
  memberActivityId: number;
  body: EditSupportersMemberRequest;
}

export function useEditSupportersMemberMutation() {
  return useMutation({
    mutationFn: ({ memberActivityId, body }: EditSupportersMemberVariables) =>
      memberApi.editSupportersMember(memberActivityId, body),
    onSuccess: async () => {
      const queryKey = memberQueries.all();
      await queryClient.cancelQueries({ queryKey });
      await queryClient.invalidateQueries({ queryKey });
      showToast(TOAST_CONTENT.memberEdited);
    },
    onError: async (error, { memberActivityId }) => {
      if (hasErrorCode(error, "MEMBER-17")) {
        await invalidateDeletedMember(memberQueries.supportersDetail(memberActivityId).queryKey);
        showToast(TOAST_CONTENT.membersAlreadyDeleted);
        return;
      }
      if (hasErrorCode(error, "MEMBER-4")) {
        showToast(TOAST_CONTENT.memberEmailDuplicated);
        return;
      }
      if (hasErrorCode(error, "MEMBER-13")) {
        showToast(TOAST_CONTENT.supportersActivityAlreadyActive);
        return;
      }
      showToast(TOAST_CONTENT.editMemberFailed);
    },
  });
}
