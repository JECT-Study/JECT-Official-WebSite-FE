import type { RefObject } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";

import { CreatingActions } from "@/components/common/drawer/CreatingActions";
import { Drawer } from "@/components/common/drawer/Drawer";
import { useCreatingDrawer } from "@/components/common/drawer/useCreatingDrawer";
import {
  SEMESTER_MEMBER_CREATE_DEFAULT_VALUES,
  semesterMemberCreateFormSchema,
  toCreateSemesterMemberRequest,
} from "@/components/member/semester-member-drawer/schemas";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { useCreateSemesterMemberMutation } from "@/hooks/member/useCreateSemesterMemberMutation";

import { SemesterMemberCreateFields } from "./SemesterMemberCreateFields";

interface SemesterMemberCreateDrawerProps {
  open: boolean;
  onClose: () => void;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

export function SemesterMemberCreateDrawer({
  open,
  onClose,
  fallbackFocusRef,
}: SemesterMemberCreateDrawerProps) {
  const form = useForm({
    resolver: zodResolver(semesterMemberCreateFormSchema),
    defaultValues: SEMESTER_MEMBER_CREATE_DEFAULT_VALUES,
  });
  const { mutateAsync: createMember, isPending: isSubmitting } = useCreateSemesterMemberMutation();
  const drawer = useCreatingDrawer({
    form,
    createDialogContent: DIALOG_CONTENT.createSemesterMember,
    discardDialogContent: DIALOG_CONTENT.discardSemesterMemberCreation,
    isSubmitting,
    onCreate: (values) => createMember(toCreateSemesterMemberRequest(values)),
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
      title="일반 구성원"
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
            <SemesterMemberCreateFields />
          </fieldset>
        </form>
      </FormProvider>
    </Drawer>
  );
}
