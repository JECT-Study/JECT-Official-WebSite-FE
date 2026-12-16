import type { RefObject } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { FormProvider, useForm } from "react-hook-form";

import { semesterQueries } from "@/apis/semester/queries";
import { CreatingActions } from "@/components/common/drawer/CreatingActions";
import { Drawer } from "@/components/common/drawer/Drawer";
import { DrawerFallback } from "@/components/common/drawer/DrawerFallback";
import { useCreatingDrawer } from "@/components/common/drawer/useCreatingDrawer";
import {
  SEMESTER_MEMBER_CREATE_DEFAULT_VALUES,
  semesterMemberCreateFormSchema,
  toCreateSemesterMemberRequest,
} from "@/components/member/semester-member-drawer/schemas";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { useCreateSemesterMemberMutation } from "@/hooks/member/useCreateSemesterMemberMutation";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";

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
  const {
    data: semesters,
    error: semestersError,
    refetch: refetchSemesters,
  } = useQuery({ ...semesterQueries.list(), enabled: open });
  const semestersLoading = useDelayedLoading(open && !semesters && !semestersError);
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
          disabled={isSubmitting || !semesters || semestersLoading.isLoading}
          onCancel={drawer.closeDrawer}
          onCreate={drawer.submitCreating}
        />
      }
    >
      {semesters && !semestersLoading.isLoading ? (
        <FormProvider {...form}>
          <form>
            <fieldset disabled={isSubmitting} className="min-w-0">
              <SemesterMemberCreateFields />
            </fieldset>
          </form>
        </FormProvider>
      ) : (
        <DrawerFallback
          loading={semestersLoading}
          error={semestersError}
          loadFailedMessage={EMPTY_STATE_CONTENT.memberCreateUnavailable}
          onRetry={() => void refetchSemesters()}
        />
      )}
    </Drawer>
  );
}
