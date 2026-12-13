import { useMutation } from "@tanstack/react-query";

import { memberMutationKeys, memberQueries } from "@/apis/member/queries";
import { queryClient } from "@/apis/queryClient";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

export function useDeleteMembersMutation(
  deleteMembers: (memberActivityIds: number[]) => Promise<number>
) {
  return useMutation({
    mutationKey: memberMutationKeys.deleteMembers(),
    mutationFn: deleteMembers,
    onSuccess: async (deletedCount) => {
      const queryKey = memberQueries.lists();
      await queryClient.cancelQueries({ queryKey });
      await queryClient.invalidateQueries({ queryKey });
      if (deletedCount === 0) {
        showToast(TOAST_CONTENT.membersAlreadyDeleted);
        return;
      }
      showToast(TOAST_CONTENT.membersDeleted);
    },
    onError: () => {
      showToast(TOAST_CONTENT.deleteMembersFailed);
    },
  });
}
