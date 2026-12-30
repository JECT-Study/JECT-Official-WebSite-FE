import { useMutation } from "@tanstack/react-query";

import { mailApi } from "@/apis/mail/api";
import { mailMutationKeys, mailQueries } from "@/apis/mail/queries";
import { queryClient } from "@/apis/queryClient";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

export function useDeleteMailTemplatesMutation() {
  return useMutation({
    mutationKey: mailMutationKeys.deleteTemplates(),
    mutationFn: mailApi.deleteTemplates,
    onSuccess: async (deletedCount) => {
      const queryKey = mailQueries.templates();
      await queryClient.cancelQueries({ queryKey });
      await queryClient.invalidateQueries({ queryKey });
      if (deletedCount === 0) {
        showToast(TOAST_CONTENT.mailTemplateAlreadyDeleted);
        return;
      }
      showToast(TOAST_CONTENT.mailTemplatesDeleted(deletedCount));
    },
    onError: () => showToast(TOAST_CONTENT.deleteMailTemplatesFailed),
  });
}
