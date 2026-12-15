import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { type EditSemesterMemberRequest, memberApi } from "@/apis/member/api";
import { memberQueries } from "@/apis/member/queries";
import { queryClient } from "@/apis/queryClient";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

import { invalidateDeletedMember } from "./invalidateDeletedMember";

interface EditSemesterMemberVariables {
  memberActivityId: number;
  body: EditSemesterMemberRequest;
}

export function useEditSemesterMemberMutation() {
  return useMutation({
    mutationFn: ({ memberActivityId, body }: EditSemesterMemberVariables) =>
      memberApi.editSemesterMember(memberActivityId, body),
    onSuccess: async () => {
      const queryKey = memberQueries.all();
      await queryClient.cancelQueries({ queryKey });
      await queryClient.invalidateQueries({ queryKey });
      showToast(TOAST_CONTENT.memberEdited);
    },
    onError: async (error, { memberActivityId }) => {
      if (hasErrorCode(error, "MEMBER-16")) {
        await invalidateDeletedMember(memberQueries.semesterDetail(memberActivityId).queryKey);
        showToast(TOAST_CONTENT.membersAlreadyDeleted);
        return;
      }
      if (hasErrorCode(error, "MEMBER-4")) {
        showToast(TOAST_CONTENT.memberEmailDuplicated);
        return;
      }
      showToast(TOAST_CONTENT.editMemberFailed);
    },
  });
}
