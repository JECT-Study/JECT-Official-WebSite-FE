import { type RefObject, useEffect, useMemo } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { hasErrorCode } from "@ject/api-client";
import { DropdownMenu } from "@jects/jds";
import { useQuery } from "@tanstack/react-query";
import { FormProvider, useForm } from "react-hook-form";

import { memberQueries } from "@/apis/member/queries";
import { queryClient } from "@/apis/queryClient";
import { Drawer } from "@/components/common/drawer/Drawer";
import { DrawerFallback } from "@/components/common/drawer/DrawerFallback";
import { EditingActions } from "@/components/common/drawer/EditingActions";
import { MoreActionsMenu } from "@/components/common/drawer/MoreActionsMenu";
import { useEditableDrawer } from "@/components/common/drawer/useEditableDrawer";
import { ViewingActions } from "@/components/common/drawer/ViewingActions";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { useEditSemesterMemberMutation } from "@/hooks/member/useEditSemesterMemberMutation";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";

import { ActivityFields } from "./ActivityFields";
import { BasicInfoFields } from "./BasicInfoFields";
import {
  createSemesterMemberFormSchema,
  type SemesterMemberFormValues,
  toEditSemesterMemberRequest,
  toSemesterMemberFormValues,
} from "./schemas";

const isMemberDeletedError = (error: unknown) => hasErrorCode(error, "MEMBER-16");

interface SemesterMemberDrawerProps {
  memberActivityId: number;
  open: boolean;
  onClose: () => void;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

export function SemesterMemberDrawer({
  memberActivityId,
  open,
  onClose,
  fallbackFocusRef,
}: SemesterMemberDrawerProps) {
  const { data, error, errorUpdatedAt, refetch } = useQuery({
    ...memberQueries.semesterDetail(memberActivityId),
    enabled: open,
  });
  const detailLoading = useDelayedLoading(open && !data && !error);
  const isDeleted = isMemberDeletedError(error);
  const resolver = useMemo(() => data && zodResolver(createSemesterMemberFormSchema(data)), [data]);
  const form = useForm<SemesterMemberFormValues>({
    resolver,
    values: data && toSemesterMemberFormValues(data),
    resetOptions: { keepDirtyValues: true },
  });
  const { mutateAsync: editMember, isPending: isSaving } = useEditSemesterMemberMutation();
  const isViewingActionsDisabled = !data || detailLoading.isLoading || isDeleted;

  const drawer = useEditableDrawer({
    form,
    saveDialogContent: DIALOG_CONTENT.saveMember,
    discardDialogContent: DIALOG_CONTENT.discardMemberChanges,
    isSaving,
    onSave: (values) => editMember({ memberActivityId, body: toEditSemesterMemberRequest(values) }),
    onClose,
    isDeletedError: isMemberDeletedError,
  });

  useEffect(() => {
    if (isDeleted) void queryClient.invalidateQueries({ queryKey: memberQueries.lists() });
  }, [isDeleted, errorUpdatedAt]);

  return (
    <Drawer
      open={open}
      onOpenChange={(open) => {
        if (!open) drawer.closeDrawer();
      }}
      title="일반 구성원"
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
            <MoreActionsMenu disabled={isViewingActionsDisabled}>
              <DropdownMenu.Button prefixIcon="clock-3" prefixIconVisible>
                변경 이력
              </DropdownMenu.Button>
            </MoreActionsMenu>
          </ViewingActions>
        )
      }
    >
      {data && !isDeleted && !detailLoading.isLoading ? (
        <FormProvider {...form}>
          <form>
            <fieldset disabled={isSaving} className="min-w-0">
              <BasicInfoFields
                isEditing={drawer.isEditing}
                semesterId={data.semester.semesterId}
                team={data.team}
              />
              <ActivityFields isEditing={drawer.isEditing} />
            </fieldset>
          </form>
        </FormProvider>
      ) : (
        <DrawerFallback
          loading={detailLoading}
          error={error}
          isDeleted={isDeleted}
          deletedMessage={EMPTY_STATE_CONTENT.memberDeleted}
          loadFailedMessage={EMPTY_STATE_CONTENT.memberLoadFailed}
          onRetry={() => void refetch()}
        />
      )}
    </Drawer>
  );
}
