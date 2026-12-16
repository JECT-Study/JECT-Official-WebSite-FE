import type { RefObject } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";

import { CreatingActions } from "@/components/common/drawer/CreatingActions";
import { Drawer } from "@/components/common/drawer/Drawer";
import { useCreatingDrawer } from "@/components/common/drawer/useCreatingDrawer";
import { MakersMemberFields } from "@/components/member/makers-member-drawer/MakersMemberFields";
import {
  MAKERS_MEMBER_CREATE_DEFAULT_VALUES,
  makersMemberCreateFormSchema,
  toCreateMakersMemberRequest,
} from "@/components/member/makers-member-drawer/schemas";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { useCreateMakersMemberMutation } from "@/hooks/member/useCreateMakersMemberMutation";

interface MakersMemberCreateDrawerProps {
  open: boolean;
  onClose: () => void;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

export function MakersMemberCreateDrawer({
  open,
  onClose,
  fallbackFocusRef,
}: MakersMemberCreateDrawerProps) {
  const form = useForm({
    resolver: zodResolver(makersMemberCreateFormSchema),
    defaultValues: MAKERS_MEMBER_CREATE_DEFAULT_VALUES,
  });
  const { mutateAsync: createMember, isPending: isSubmitting } = useCreateMakersMemberMutation();
  const drawer = useCreatingDrawer({
    form,
    createDialogContent: DIALOG_CONTENT.createMakersMember,
    discardDialogContent: DIALOG_CONTENT.discardMakersMemberCreation,
    isSubmitting,
    onCreate: (values) => createMember(toCreateMakersMemberRequest(values)),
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
      title="메이커스 팀"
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
            <MakersMemberFields isEditing isCreating />
          </fieldset>
        </form>
      </FormProvider>
    </Drawer>
  );
}
