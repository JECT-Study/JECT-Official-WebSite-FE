import type { RefObject } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";

import { CreatingActions } from "@/components/common/drawer/CreatingActions";
import { Drawer } from "@/components/common/drawer/Drawer";
import { useCreatingDrawer } from "@/components/common/drawer/useCreatingDrawer";
import {
  SUPPORTERS_MEMBER_CREATE_DEFAULT_VALUES,
  supportersMemberCreateFormSchema,
  toCreateSupportersMemberRequest,
} from "@/components/member/supporters-member-drawer/schemas";
import { SupportersMemberFields } from "@/components/member/supporters-member-drawer/SupportersMemberFields";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { useCreateSupportersMemberMutation } from "@/hooks/member/useCreateSupportersMemberMutation";

interface SupportersMemberCreateDrawerProps {
  open: boolean;
  onClose: () => void;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

export function SupportersMemberCreateDrawer({
  open,
  onClose,
  fallbackFocusRef,
}: SupportersMemberCreateDrawerProps) {
  const form = useForm({
    resolver: zodResolver(supportersMemberCreateFormSchema),
    defaultValues: SUPPORTERS_MEMBER_CREATE_DEFAULT_VALUES,
  });
  const { mutateAsync: createMember, isPending: isSubmitting } =
    useCreateSupportersMemberMutation();
  const drawer = useCreatingDrawer({
    form,
    createDialogContent: DIALOG_CONTENT.createSupportersMember,
    discardDialogContent: DIALOG_CONTENT.discardSupportersMemberCreation,
    isSubmitting,
    onCreate: (values) => createMember(toCreateSupportersMemberRequest(values)),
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
      title="운영 서포터즈"
      headerAction={
        <CreatingActions
          disabled={isSubmitting}
          onCancel={drawer.closeDrawer}
          onCreate={drawer.submitCreating}
        />
      }
    >
      <FormProvider {...form}>
        <form>
          <fieldset disabled={isSubmitting} className="min-w-0">
            <SupportersMemberFields isEditing isCreating />
          </fieldset>
        </form>
      </FormProvider>
    </Drawer>
  );
}
