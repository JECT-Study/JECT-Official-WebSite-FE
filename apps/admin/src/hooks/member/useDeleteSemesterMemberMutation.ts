import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { memberApi } from "@/apis/member/api";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

import { invalidateDeletedMember } from "./invalidateDeletedMember";

export function useDeleteSemesterMemberMutation() {
  return useMutation({
    mutationFn: memberApi.deleteSemesterMember,
    onSuccess: async (_, memberActivityId) => {
      await invalidateDeletedMember(memberActivityId);
      showToast(TOAST_CONTENT.memberDeleted);
    },
    onError: async (error, memberActivityId) => {
      if (hasErrorCode(error, "MEMBER-16")) {
        await invalidateDeletedMember(memberActivityId);
        showToast(TOAST_CONTENT.membersAlreadyDeleted);
        return;
      }
      showToast(TOAST_CONTENT.deleteMembersFailed);
    },
  });
}
