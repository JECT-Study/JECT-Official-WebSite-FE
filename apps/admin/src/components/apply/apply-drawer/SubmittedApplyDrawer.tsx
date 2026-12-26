import type { RefObject } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { hasErrorCode } from "@ject/api-client";
import { showDialog } from "@ject/ui/dialog";
import { DropdownMenu, SelectField } from "@jects/jds";
import { useQuery } from "@tanstack/react-query";
import { Controller, FormProvider, useForm, useFormContext } from "react-hook-form";

import { applyQueries } from "@/apis/apply/queries";
import { selectionResultSchema } from "@/apis/apply/schemas";
import { Drawer } from "@/components/common/drawer/Drawer";
import { DrawerFallback } from "@/components/common/drawer/DrawerFallback";
import { EditingActions } from "@/components/common/drawer/EditingActions";
import { MoreActionsMenu } from "@/components/common/drawer/MoreActionsMenu";
import { useEditableDrawer } from "@/components/common/drawer/useEditableDrawer";
import { ViewingActions } from "@/components/common/drawer/ViewingActions";
import { SELECTION_RESULT_LABELS } from "@/constants/apply";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { useDeleteApplyMutation } from "@/hooks/apply/useDeleteApplyMutation";
import { useEditApplyMutation } from "@/hooks/apply/useEditApplyMutation";
import { useInvalidateListsOnApplyUnavailable } from "@/hooks/apply/useInvalidateListsOnApplyUnavailable";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";
import { toOptions } from "@/utils/toOptions";

import { AnswerFields } from "./AnswerFields";
import { BasicInfoFields } from "./BasicInfoFields";
import {
  submittedApplyFormSchema,
  type SubmittedApplyFormValues,
  toSubmittedEditApplyRequest,
  toSubmittedFormValues,
} from "./schemas";

const SELECTION_RESULT_OPTIONS = toOptions(selectionResultSchema.options, SELECTION_RESULT_LABELS);

function SelectionResultInput() {
  const { control } = useFormContext<SubmittedApplyFormValues>();

  return (
    <Controller
      control={control}
      name="selectionResult"
      render={({ field }) => (
        <SelectField.Input
          options={SELECTION_RESULT_OPTIONS}
          placeholder="옵션을 선택해주세요"
          value={field.value ?? null}
          onChange={field.onChange}
        />
      )}
    />
  );
}

function isApplyDeletedError(error: unknown) {
  return hasErrorCode(error, "APPLY-1");
}

interface SubmittedApplyDrawerProps {
  applyId: number;
  open: boolean;
  onClose: () => void;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

export function SubmittedApplyDrawer({
  applyId,
  open,
  onClose,
  fallbackFocusRef,
}: SubmittedApplyDrawerProps) {
  const { data, error, errorUpdatedAt, refetch } = useQuery({
    ...applyQueries.detail(applyId),
    enabled: open,
  });
  const detailLoading = useDelayedLoading(open && !data && !error);
  const isDeleted = isApplyDeletedError(error);
  const form = useForm({
    resolver: zodResolver(submittedApplyFormSchema),
    values: data && toSubmittedFormValues(data),
    // 편집 중 재조회되어도 사용자가 수정한 값은 덮어쓰지 않는다.
    // form.reset()에도 적용되므로 편집을 끝낼 때는 끄고 호출한다.
    resetOptions: { keepDirtyValues: true },
  });
  const { mutateAsync: editApply, isPending: isSaving } = useEditApplyMutation();
  const { mutateAsync: deleteApply, isPending: isDeleting } = useDeleteApplyMutation();
  const isViewingActionsDisabled = !data || detailLoading.isLoading || isDeleted || isDeleting;

  const drawer = useEditableDrawer({
    form,
    saveDialogContent: DIALOG_CONTENT.saveApply,
    discardDialogContent: DIALOG_CONTENT.discardApplyChanges,
    isSaving,
    onSave: async (values) => {
      await editApply({ applyId, body: toSubmittedEditApplyRequest(values) });
      // 저장 후 reset은 현재 값을 기본값으로 남기므로 직접 비운다.
      form.setValue("deletePortfolioIds", []);
    },
    onClose,
    isDeletedError: isApplyDeletedError,
  });

  useInvalidateListsOnApplyUnavailable(applyId, isDeleted, errorUpdatedAt);

  const openDeleteDialog = () => {
    void showDialog(DIALOG_CONTENT.deleteApply, {
      onPrimaryClick: () =>
        deleteApply(applyId, {
          onSuccess: onClose,
          onError: (error) => {
            if (isApplyDeletedError(error)) onClose();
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
      title="지원서 정보"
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
              <DropdownMenu.Button
                prefixIcon="trash"
                prefixIconVisible
                // JDS 메뉴 항목에 색상을 지정할 수 있는 옵션이 없으므로 아이콘과 레이블에 직접 지정한다.
                className="*:text-feedback-destructive-neutral"
                onSelect={openDeleteDialog}
              >
                삭제
              </DropdownMenu.Button>
            </MoreActionsMenu>
          </ViewingActions>
        )
      }
    >
      {/* 재조회만 실패했다면 이전 데이터를 계속 보여 주되, 삭제된 지원서는 삭제 안내를 보여 준다. */}
      {data && !isDeleted && !detailLoading.isLoading ? (
        <FormProvider {...form}>
          <form>
            <fieldset disabled={isSaving} className="min-w-0">
              <BasicInfoFields
                isEditing={drawer.isEditing}
                selectionResultInput={<SelectionResultInput />}
                waitlistNumber={data.waitlistNumber}
              />
              <AnswerFields
                isEditing={drawer.isEditing}
                answers={data.answers}
                portfolios={data.portfolios}
              />
            </fieldset>
          </form>
        </FormProvider>
      ) : (
        <DrawerFallback
          loading={detailLoading}
          error={error}
          emptyMessage={isDeleted ? EMPTY_STATE_CONTENT.applyDeleted : undefined}
          loadFailedMessage={EMPTY_STATE_CONTENT.applyLoadFailed}
          onRetry={() => void refetch()}
        />
      )}
    </Drawer>
  );
}
