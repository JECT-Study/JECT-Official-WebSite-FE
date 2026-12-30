import type { RefObject } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";

import { CreatingActions } from "@/components/common/drawer/CreatingActions";
import { Drawer } from "@/components/common/drawer/Drawer";
import { useCreatingDrawer } from "@/components/common/drawer/useCreatingDrawer";
import { MailTemplateFields } from "@/components/mail/mail-template-drawer/MailTemplateFields";
import {
  MAIL_TEMPLATE_CREATE_DEFAULT_VALUES,
  mailTemplateFormSchema,
} from "@/components/mail/mail-template-drawer/schemas";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { useCreateMailTemplateMutation } from "@/hooks/mail/useCreateMailTemplateMutation";

interface MailTemplateCreateDrawerProps {
  open: boolean;
  onClose: () => void;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

export function MailTemplateCreateDrawer({
  open,
  onClose,
  fallbackFocusRef,
}: MailTemplateCreateDrawerProps) {
  const form = useForm({
    resolver: zodResolver(mailTemplateFormSchema),
    defaultValues: MAIL_TEMPLATE_CREATE_DEFAULT_VALUES,
  });
  const { mutateAsync: createMailTemplate, isPending: isSubmitting } =
    useCreateMailTemplateMutation();
  const drawer = useCreatingDrawer({
    form,
    discardDialogContent: DIALOG_CONTENT.discardMailTemplateCreation,
    isSubmitting,
    onCreate: createMailTemplate,
    onClose,
  });

  return (
    <Drawer
      open={open}
      onOpenChange={(open) => {
        if (!open) drawer.closeDrawer();
      }}
      onCloseComplete={drawer.resetForm}
      fallbackFocusRef={fallbackFocusRef}
      title="메일 템플릿 추가"
      maxWidth={840}
      headerAction={
        <CreatingActions
          disabled={isSubmitting}
          onCancel={drawer.closeDrawer}
          onCreate={drawer.submitCreating}
        />
      }
    >
      <FormProvider {...form}>
        <form inert={isSubmitting}>
          <fieldset disabled={isSubmitting} className="min-w-0">
            <MailTemplateFields isEditing />
          </fieldset>
        </form>
      </FormProvider>
    </Drawer>
  );
}
