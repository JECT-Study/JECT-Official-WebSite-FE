import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { type EditMakersMemberRequest, memberApi } from "@/apis/member/api";
import { memberQueries } from "@/apis/member/queries";
import { queryClient } from "@/apis/queryClient";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

import { invalidateDeletedMember } from "./invalidateDeletedMember";

interface EditMakersMemberVariables {
  memberActivityId: number;
  body: EditMakersMemberRequest;
}

export function useEditMakersMemberMutation() {
  return useMutation({
    mutationFn: ({ memberActivityId, body }: EditMakersMemberVariables) =>
      memberApi.editMakersMember(memberActivityId, body),
    onSuccess: async () => {
      const queryKey = memberQueries.all();
      await queryClient.cancelQueries({ queryKey });
      await queryClient.invalidateQueries({ queryKey });
      showToast(TOAST_CONTENT.memberEdited);
    },
    onError: async (error, { memberActivityId }) => {
      if (hasErrorCode(error, "MEMBER-15")) {
        await invalidateDeletedMember(memberQueries.makersDetail(memberActivityId).queryKey);
        showToast(TOAST_CONTENT.membersAlreadyDeleted);
        return;
      }
      if (hasErrorCode(error, "MEMBER-4")) {
        showToast(TOAST_CONTENT.memberEmailDuplicated);
        return;
      }
      if (hasErrorCode(error, "MEMBER-10")) {
        showToast(TOAST_CONTENT.makersActivityAlreadyActive);
        return;
      }
      showToast(TOAST_CONTENT.editMemberFailed);
    },
  });
}
