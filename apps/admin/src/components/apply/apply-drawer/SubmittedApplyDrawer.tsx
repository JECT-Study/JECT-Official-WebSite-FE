import { type RefObject, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { hasErrorCode } from "@ject/api-client";
import { showDialog } from "@ject/ui/dialog";
import { EmptyState, Spinner } from "@jects/jds";
import { useQuery } from "@tanstack/react-query";
import { FormProvider, useForm } from "react-hook-form";

import { applyQueries } from "@/apis/apply/queries";
import { Drawer } from "@/components/common/drawer/Drawer";
import { LoadErrorState } from "@/components/common/load-error-state/LoadErrorState";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { useDeleteApplyMutation } from "@/hooks/apply/useDeleteApplyMutation";
import { useEditApplyMutation } from "@/hooks/apply/useEditApplyMutation";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";
import { cn } from "@/utils/cn";

import { AnswerFields } from "./AnswerFields";
import { BasicInfoFields } from "./BasicInfoFields";
import { EditingActions, ViewingActions } from "./HeaderActions";
import {
  submittedApplyFormSchema,
  type SubmittedApplyFormValues,
  toSubmittedEditApplyRequest,
  toSubmittedFormValues,
} from "./schemas";

interface FallbackStateProps {
  error: Error | null;
  onRetry: () => void;
}

function FallbackState({ error, onRetry }: FallbackStateProps) {
  if (!error) return null;
  if (hasErrorCode(error, "APPLY-1")) {
    return <EmptyState {...EMPTY_STATE_CONTENT.applyDeleted} />;
  }
  return <LoadErrorState {...EMPTY_STATE_CONTENT.applyLoadFailed} onRetry={onRetry} />;
}

interface SubmittedApplyDrawerProps {
  applyId: number | null;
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
  const [isEditing, setIsEditing] = useState(false);
  const { data, error, refetch } = useQuery({ ...applyQueries.detail(applyId), enabled: open });
  const detailLoading = useDelayedLoading(open && !data && !error);
  const isDeleted = hasErrorCode(error, "APPLY-1");
  const form = useForm<SubmittedApplyFormValues>({
    resolver: zodResolver(submittedApplyFormSchema),
    values: data && toSubmittedFormValues(data),
    // 편집 중 재조회되어도 사용자가 수정한 값은 덮어쓰지 않는다.
    // form.reset()에도 적용되므로 편집을 끝낼 때는 끄고 호출한다.
    resetOptions: { keepDirtyValues: true },
  });
  const { mutateAsync: editApply, isPending: isSaving } = useEditApplyMutation();
  const { mutateAsync: deleteApply, isPending: isDeleting } = useDeleteApplyMutation();
  const { isDirty } = form.formState;
  // 확인 후 편집 모드가 끝나면 다이얼로그를 연 버튼이 사라지므로 편집 버튼으로 포커스를 돌려준다.
  const editButtonRef = useRef<HTMLButtonElement>(null);

  const cancelEditing = () => {
    form.reset(undefined, { keepDirtyValues: false });
    setIsEditing(false);
  };

  const openSaveDialog = (values: SubmittedApplyFormValues) => {
    if (applyId === null) return;
    void showDialog(DIALOG_CONTENT.saveApply, {
      onPrimaryClick: () =>
        editApply(
          { applyId, body: toSubmittedEditApplyRequest(values) },
          {
            onSuccess: () => {
              form.reset(values, { keepDirtyValues: false });
              setIsEditing(false);
              onClose();
            },
            onError: (error) => {
              if (!hasErrorCode(error, "APPLY-1")) return;
              cancelEditing();
              onClose();
            },
          }
        ),
      fallbackFocusRef: editButtonRef,
    });
  };

  const openDeleteDialog = () => {
    if (applyId === null) return;
    void showDialog(DIALOG_CONTENT.deleteApply, {
      onPrimaryClick: () =>
        deleteApply(applyId, {
          onSuccess: onClose,
          onError: (error) => {
            if (hasErrorCode(error, "APPLY-1")) onClose();
          },
        }),
      fallbackFocusRef: editButtonRef,
    });
  };

  const confirmCancel = (onDiscard: () => void) => {
    if (!isDirty) return onDiscard();
    void showDialog(DIALOG_CONTENT.discardApplyChanges, {
      onSecondaryClick: onDiscard,
      fallbackFocusRef: editButtonRef,
    });
  };

  return (
    <Drawer
      open={open}
      onOpenChange={(open) => {
        if (open || isSaving) return;
        confirmCancel(() => {
          cancelEditing();
          onClose();
        });
      }}
      title="지원서 정보"
      fallbackFocusRef={fallbackFocusRef}
      headerAction={
        isEditing ? (
          <EditingActions
            disabled={isSaving}
            onCancel={() => confirmCancel(cancelEditing)}
            onSave={() => void form.handleSubmit(openSaveDialog)()}
          />
        ) : (
          <ViewingActions
            disabled={!data || detailLoading.isLoading || isDeleted || isDeleting}
            editButtonRef={editButtonRef}
            onEdit={() => setIsEditing(true)}
            onDelete={openDeleteDialog}
          />
        )
      }
    >
      {/* 재조회만 실패했다면 이전 데이터를 계속 보여 주되, 삭제된 지원서는 삭제 안내를 보여 준다. */}
      {data && !isDeleted && !detailLoading.isLoading ? (
        <FormProvider {...form}>
          <form>
            <fieldset disabled={isSaving} className="min-w-0">
              <BasicInfoFields isEditing={isEditing} waitlistNumber={data.waitlistNumber} />
              <AnswerFields
                isEditing={isEditing}
                answers={data.answers}
                portfolios={data.portfolios}
              />
            </fieldset>
          </form>
        </FormProvider>
      ) : detailLoading.isLoading ? (
        <div className="flex h-full items-center justify-center">
          <Spinner size="xl" className={cn(!detailLoading.isVisible && "invisible")} />
        </div>
      ) : (
        <div className="px-margin-lg pt-24 tablet:pt-32">
          <FallbackState error={error} onRetry={() => void refetch()} />
        </div>
      )}
    </Drawer>
  );
}
