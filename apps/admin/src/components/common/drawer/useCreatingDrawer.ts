import { type DialogContent, showDialog } from "@ject/ui/dialog";
import type { FieldValues, UseFormReturn } from "react-hook-form";

interface UseCreatingDrawerOptions<TValues extends FieldValues, TOutput> {
  form: UseFormReturn<TValues, unknown, TOutput>;
  createDialogContent?: DialogContent;
  discardDialogContent: DialogContent;
  isSubmitting: boolean;
  onCreate: (values: TOutput) => Promise<unknown>;
  onClose: () => void;
}

export function useCreatingDrawer<TValues extends FieldValues, TOutput>({
  form,
  createDialogContent,
  discardDialogContent,
  isSubmitting,
  onCreate,
  onClose,
}: UseCreatingDrawerOptions<TValues, TOutput>) {
  const { isDirty } = form.formState;

  const create = async (values: TOutput) => {
    await onCreate(values);
    onClose();
  };

  const handleValidSubmit = async (values: TOutput) => {
    if (createDialogContent) {
      void showDialog(createDialogContent, { onPrimaryClick: () => create(values) });
      return;
    }
    await create(values).catch(() => undefined);
  };

  const closeDrawer = () => {
    if (isSubmitting) return;
    if (!isDirty) return onClose();
    void showDialog(discardDialogContent, { onSecondaryClick: onClose });
  };

  return {
    closeDrawer,
    resetForm: () => form.reset(),
    submitCreating: () => void form.handleSubmit(handleValidSubmit)(),
  };
}
