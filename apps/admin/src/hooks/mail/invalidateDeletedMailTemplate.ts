import { mailQueries } from "@/apis/mail/queries";
import { queryClient } from "@/apis/queryClient";

export async function invalidateDeletedMailTemplate(templateId: number) {
  await queryClient.cancelQueries({ queryKey: mailQueries.templates() });
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: mailQueries.templateLists() }),
    queryClient.invalidateQueries({
      queryKey: mailQueries.templateDetail(templateId).queryKey,
      refetchType: "none",
    }),
  ]);
}
