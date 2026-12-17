import type { RefObject } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { hasErrorCode } from "@ject/api-client";
import { FormProvider, useForm } from "react-hook-form";

import { CreatingActions } from "@/components/common/drawer/CreatingActions";
import { Drawer } from "@/components/common/drawer/Drawer";
import { useCreatingDrawer } from "@/components/common/drawer/useCreatingDrawer";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { useCreateAccountMutation } from "@/hooks/account/useCreateAccountMutation";

import { AccountCreateFields } from "./AccountCreateFields";
import {
  ACCOUNT_CREATE_DEFAULT_VALUES,
  accountCreateFormSchema,
  toCreateAccountRequest,
} from "./schemas";

interface AccountCreateDrawerProps {
  open: boolean;
  onClose: () => void;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

export function AccountCreateDrawer({ open, onClose, fallbackFocusRef }: AccountCreateDrawerProps) {
  const form = useForm({
    resolver: zodResolver(accountCreateFormSchema),
    defaultValues: ACCOUNT_CREATE_DEFAULT_VALUES,
  });
  const { mutateAsync: createAccount, isPending: isSubmitting } = useCreateAccountMutation();
  const drawer = useCreatingDrawer({
    form,
    createDialogContent: DIALOG_CONTENT.createAccount,
    discardDialogContent: DIALOG_CONTENT.discardAccountCreation,
    isSubmitting,
    onCreate: async (values) => {
      try {
        await createAccount(toCreateAccountRequest(values));
      } catch (error) {
        if (hasErrorCode(error, "ADMIN-8")) {
          form.setError("email", { message: "이미 사용 중인 이메일입니다." });
        }
        throw error;
      }
    },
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
      title="관리자 계정 추가"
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
            <AccountCreateFields />
          </fieldset>
        </form>
      </FormProvider>
    </Drawer>
  );
}
