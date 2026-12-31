import { useMutation } from "@tanstack/react-query";

import { mailApi } from "@/apis/mail/api";
import { mailQueries } from "@/apis/mail/queries";
import { queryClient } from "@/apis/queryClient";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

export function useCreateMailTemplateMutation() {
  return useMutation({
    mutationFn: mailApi.createTemplate,
    onSuccess: async () => {
      const queryKey = mailQueries.templateLists();
      await queryClient.cancelQueries({ queryKey });
      await queryClient.invalidateQueries({ queryKey });
      showToast(TOAST_CONTENT.mailTemplateCreated);
    },
    onError: () => showToast(TOAST_CONTENT.createMailTemplateFailed),
  });
}
