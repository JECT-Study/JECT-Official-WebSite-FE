import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { memberApi } from "@/apis/member/api";
import { memberQueries } from "@/apis/member/queries";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

import { invalidateDeletedMember } from "./invalidateDeletedMember";

export function useDeleteSupportersMemberMutation() {
  return useMutation({
    mutationFn: memberApi.deleteSupportersMember,
    onSuccess: async (_, memberActivityId) => {
      await invalidateDeletedMember(memberQueries.supportersDetail(memberActivityId).queryKey);
      showToast(TOAST_CONTENT.memberDeleted);
    },
    onError: async (error, memberActivityId) => {
      if (hasErrorCode(error, "MEMBER-17")) {
        await invalidateDeletedMember(memberQueries.supportersDetail(memberActivityId).queryKey);
        showToast(TOAST_CONTENT.membersAlreadyDeleted);
        return;
      }
      showToast(TOAST_CONTENT.deleteMembersFailed);
    },
  });
}
