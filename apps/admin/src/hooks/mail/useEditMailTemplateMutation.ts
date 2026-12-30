import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { type EditMailTemplateRequest, mailApi } from "@/apis/mail/api";
import { mailQueries } from "@/apis/mail/queries";
import { queryClient } from "@/apis/queryClient";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

import { invalidateDeletedMailTemplate } from "./invalidateDeletedMailTemplate";

interface EditMailTemplateVariables {
  templateId: number;
  body: EditMailTemplateRequest;
}

export function useEditMailTemplateMutation() {
  return useMutation({
    mutationFn: ({ templateId, body }: EditMailTemplateVariables) =>
      mailApi.editTemplate(templateId, body),
    onSuccess: async () => {
      const queryKey = mailQueries.templates();
      await queryClient.cancelQueries({ queryKey });
      await queryClient.invalidateQueries({ queryKey });
      showToast(TOAST_CONTENT.mailTemplateEdited);
    },
    onError: async (error, { templateId }) => {
      if (hasErrorCode(error, "MAIL-1")) {
        await invalidateDeletedMailTemplate(templateId);
        showToast(TOAST_CONTENT.mailTemplateAlreadyDeleted);
        return;
      }
      showToast(TOAST_CONTENT.editMailTemplateFailed);
    },
  });
}
