import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { mailApi } from "@/apis/mail/api";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

import { invalidateDeletedMailTemplate } from "./invalidateDeletedMailTemplate";

export function useDeleteMailTemplateMutation() {
  return useMutation({
    mutationFn: mailApi.deleteTemplate,
    onSuccess: async (_, templateId) => {
      await invalidateDeletedMailTemplate(templateId);
      showToast(TOAST_CONTENT.mailTemplateDeleted);
    },
    onError: async (error, templateId) => {
      if (hasErrorCode(error, "MAIL-1")) {
        await invalidateDeletedMailTemplate(templateId);
        showToast(TOAST_CONTENT.mailTemplateAlreadyDeleted);
        return;
      }
      showToast(TOAST_CONTENT.deleteMailTemplatesFailed);
    },
  });
}
