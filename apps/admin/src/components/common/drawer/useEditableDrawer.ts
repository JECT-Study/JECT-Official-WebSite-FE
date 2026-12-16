import { useRef, useState } from "react";

import { type DialogContent, showDialog } from "@ject/ui/dialog";
import type { FieldValues, UseFormReturn } from "react-hook-form";

interface UseEditableDrawerOptions<TValues extends FieldValues, TOutput> {
  form: UseFormReturn<TValues, unknown, TOutput>;
  saveDialogContent: DialogContent;
  discardDialogContent: DialogContent;
  isSaving: boolean;
  onSave: (values: TOutput) => Promise<unknown>;
  onClose: () => void;
  isDeletedError: (error: unknown) => boolean;
}

export function useEditableDrawer<TValues extends FieldValues, TOutput = TValues>({
  form,
  saveDialogContent,
  discardDialogContent,
  isSaving,
  onSave,
  onClose,
  isDeletedError,
}: UseEditableDrawerOptions<TValues, TOutput>) {
  const [isEditing, setIsEditing] = useState(false);
  const { isDirty } = form.formState;
  // 확인 후 편집 모드가 종료되면 다이얼로그를 열었던 버튼이 사라지므로 편집 버튼으로 포커스를 이동한다.
  const editButtonRef = useRef<HTMLButtonElement>(null);

  const resetEditing = () => {
    form.reset(undefined, { keepDirtyValues: false });
    setIsEditing(false);
  };

  const openSaveDialog = (values: TOutput) => {
    void showDialog(saveDialogContent, {
      onPrimaryClick: async () => {
        try {
          await onSave(values);
          form.reset(form.getValues(), { keepDirtyValues: false });
          setIsEditing(false);
        } catch (error) {
          if (isDeletedError(error)) {
            resetEditing();
            onClose();
          }
          throw error;
        }
      },
      fallbackFocusRef: editButtonRef,
    });
  };

  const confirmDiscard = (onDiscard: () => void) => {
    if (!isDirty) return onDiscard();
    void showDialog(discardDialogContent, {
      onSecondaryClick: onDiscard,
      fallbackFocusRef: editButtonRef,
    });
  };

  const closeDrawer = () => {
    if (isSaving) return;
    confirmDiscard(() => {
      resetEditing();
      onClose();
    });
  };

  return {
    isEditing,
    editButtonRef,
    startEditing: () => setIsEditing(true),
    cancelEditing: () => confirmDiscard(resetEditing),
    saveEditing: () => void form.handleSubmit(openSaveDialog)(),
    closeDrawer,
  };
}
