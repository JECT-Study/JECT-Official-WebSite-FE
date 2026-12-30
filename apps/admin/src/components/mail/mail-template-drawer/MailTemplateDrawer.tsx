import { type RefObject, useEffect } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { hasErrorCode } from "@ject/api-client";
import { showDialog } from "@ject/ui/dialog";
import { LabelButton } from "@jects/jds";
import { useQuery } from "@tanstack/react-query";
import { FormProvider, useForm } from "react-hook-form";

import { mailQueries } from "@/apis/mail/queries";
import { queryClient } from "@/apis/queryClient";
import { Drawer } from "@/components/common/drawer/Drawer";
import { DrawerFallback } from "@/components/common/drawer/DrawerFallback";
import { EditingActions } from "@/components/common/drawer/EditingActions";
import { useEditableDrawer } from "@/components/common/drawer/useEditableDrawer";
import { ViewingActions } from "@/components/common/drawer/ViewingActions";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { useDeleteMailTemplateMutation } from "@/hooks/mail/useDeleteMailTemplateMutation";
import { useEditMailTemplateMutation } from "@/hooks/mail/useEditMailTemplateMutation";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";

import { MailTemplateFields } from "./MailTemplateFields";
import { mailTemplateFormSchema, toMailTemplateFormValues } from "./schemas";

function isMailTemplateDeletedError(error: unknown) {
  return hasErrorCode(error, "MAIL-1");
}

interface MailTemplateDrawerProps {
  templateId: number;
  open: boolean;
  onClose: () => void;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

export function MailTemplateDrawer({
  templateId,
  open,
  onClose,
  fallbackFocusRef,
}: MailTemplateDrawerProps) {
  const { data, error, errorUpdatedAt, refetch } = useQuery({
    ...mailQueries.templateDetail(templateId),
    enabled: open,
  });
  const detailLoading = useDelayedLoading(open && !data && !error);
  const isDeleted = isMailTemplateDeletedError(error);
  const form = useForm({
    resolver: zodResolver(mailTemplateFormSchema),
    values: data && toMailTemplateFormValues(data),
    resetOptions: { keepDirtyValues: true },
  });
  const { mutateAsync: editMailTemplate, isPending: isSaving } = useEditMailTemplateMutation();
  const { mutateAsync: deleteMailTemplate, isPending: isDeleting } =
    useDeleteMailTemplateMutation();
  const isViewingActionsDisabled = !data || detailLoading.isLoading || isDeleted || isDeleting;

  const drawer = useEditableDrawer({
    form,
    saveDialogContent: DIALOG_CONTENT.saveMailTemplate,
    discardDialogContent: DIALOG_CONTENT.discardMailTemplateChanges,
    isSaving,
    onSave: (body) => editMailTemplate({ templateId, body }),
    onClose,
    isDeletedError: isMailTemplateDeletedError,
  });

  useEffect(() => {
    if (isDeleted) void queryClient.invalidateQueries({ queryKey: mailQueries.templateLists() });
  }, [isDeleted, errorUpdatedAt]);

  const openDeleteDialog = () => {
    void showDialog(DIALOG_CONTENT.deleteMailTemplate, {
      onPrimaryClick: () =>
        deleteMailTemplate(templateId, {
          onSuccess: onClose,
          onError: (error) => {
            if (isMailTemplateDeletedError(error)) onClose();
          },
        }),
      fallbackFocusRef: drawer.editButtonRef,
    });
  };

  return (
    <Drawer
      open={open}
      onOpenChange={(open) => {
        if (!open) drawer.closeDrawer();
      }}
      onCloseComplete={drawer.resetEditing}
      title={data?.name ?? "메일 템플릿"}
      maxWidth={840}
      fallbackFocusRef={fallbackFocusRef}
      headerAction={
        drawer.isEditing ? (
          <EditingActions
            disabled={isSaving}
            onCancel={drawer.cancelEditing}
            onSave={drawer.saveEditing}
          />
        ) : (
          <ViewingActions
            disabled={isViewingActionsDisabled}
            editButtonRef={drawer.editButtonRef}
            onEdit={drawer.startEditing}
          >
            <LabelButton
              feedback="destructive"
              size="md"
              disabled={isViewingActionsDisabled}
              onClick={openDeleteDialog}
            >
              삭제
            </LabelButton>
          </ViewingActions>
        )
      }
    >
      {data && !isDeleted && !detailLoading.isLoading ? (
        <FormProvider {...form}>
          <form>
            <fieldset disabled={isSaving} className="min-w-0">
              <MailTemplateFields isEditing={drawer.isEditing} />
            </fieldset>
          </form>
        </FormProvider>
      ) : (
        <DrawerFallback
          loading={detailLoading}
          error={error}
          emptyMessage={isDeleted ? EMPTY_STATE_CONTENT.mailTemplateDeleted : undefined}
          loadFailedMessage={EMPTY_STATE_CONTENT.mailTemplateLoadFailed}
          onRetry={() => void refetch()}
        />
      )}
    </Drawer>
  );
}
