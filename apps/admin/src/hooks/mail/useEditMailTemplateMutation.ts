import { hasErrorCode } from "@ject/api-client";
import { type QueryKey, useMutation } from "@tanstack/react-query";

import { type EditMailTemplateRequest, mailApi } from "@/apis/mail/api";
import { mailQueries } from "@/apis/mail/queries";
import { queryClient } from "@/apis/queryClient";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

interface EditMailTemplateVariables {
  templateId: number;
  body: EditMailTemplateRequest;
}

async function refetchMailTemplates(queryKey: QueryKey) {
  await queryClient.cancelQueries({ queryKey });
  await queryClient.invalidateQueries({ queryKey });
}

export function useEditMailTemplateMutation() {
  return useMutation({
    mutationFn: ({ templateId, body }: EditMailTemplateVariables) =>
      mailApi.editTemplate(templateId, body),
    onSuccess: async () => {
      await refetchMailTemplates(mailQueries.templates());
      showToast(TOAST_CONTENT.mailTemplateEdited);
    },
    onError: async (error, { templateId }) => {
      if (hasErrorCode(error, "MAIL-1")) {
        void queryClient.invalidateQueries({
          queryKey: mailQueries.templateDetail(templateId).queryKey,
          refetchType: "none",
        });
        await refetchMailTemplates(mailQueries.templateLists());
        showToast(TOAST_CONTENT.mailTemplateAlreadyDeleted);
        return;
      }
      showToast(TOAST_CONTENT.editMailTemplateFailed);
    },
  });
}
