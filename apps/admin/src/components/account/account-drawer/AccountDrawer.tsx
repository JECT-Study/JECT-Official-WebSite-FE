import type { RefObject } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { hasErrorCode } from "@ject/api-client";
import { FormProvider, useForm } from "react-hook-form";

import type { Account } from "@/apis/account/schemas";
import { Drawer } from "@/components/common/drawer/Drawer";
import { EditingActions } from "@/components/common/drawer/EditingActions";
import { useEditableDrawer } from "@/components/common/drawer/useEditableDrawer";
import { ViewingActions } from "@/components/common/drawer/ViewingActions";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { useEditAccountMutation } from "@/hooks/account/useEditAccountMutation";

import { AccountFields } from "./AccountFields";
import { accountEditFormSchema, toAccountEditFormValues, toEditAccountRequest } from "./schemas";

function isAccountNotFoundError(error: unknown) {
  return hasErrorCode(error, "ADMIN-1");
}

interface AccountDrawerProps {
  account: Account;
  canEdit: boolean;
  isSelf: boolean;
  open: boolean;
  onClose: () => void;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

export function AccountDrawer({
  account,
  canEdit,
  isSelf,
  open,
  onClose,
  fallbackFocusRef,
}: AccountDrawerProps) {
  const form = useForm({
    resolver: zodResolver(accountEditFormSchema),
    values: toAccountEditFormValues(account),
    resetOptions: { keepDirtyValues: true },
  });
  const { mutateAsync: editAccount, isPending: isSaving } = useEditAccountMutation();
  const drawer = useEditableDrawer({
    form,
    saveDialogContent: DIALOG_CONTENT.saveAccount,
    discardDialogContent: DIALOG_CONTENT.discardAccountChanges,
    isSaving,
    onSave: async (values) => {
      await editAccount({ memberId: account.id, body: toEditAccountRequest(values) });
      onClose();
    },
    onClose,
    isDeletedError: isAccountNotFoundError,
  });

  return (
    <Drawer
      open={open}
      onOpenChange={(open) => {
        if (!open) drawer.closeDrawer();
      }}
      onCloseComplete={drawer.resetEditing}
      title={account.name ?? account.email}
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
            disabled={!canEdit}
            editButtonRef={drawer.editButtonRef}
            onEdit={drawer.startEditing}
          />
        )
      }
    >
      <FormProvider {...form}>
        <form>
          <fieldset disabled={isSaving} className="min-w-0">
            <AccountFields email={account.email} isEditing={drawer.isEditing} isSelf={isSelf} />
          </fieldset>
        </form>
      </FormProvider>
    </Drawer>
  );
}
