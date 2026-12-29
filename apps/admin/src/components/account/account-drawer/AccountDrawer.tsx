import { type RefObject, useEffect } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { hasErrorCode } from "@ject/api-client";
import { useQuery } from "@tanstack/react-query";
import { FormProvider, useForm } from "react-hook-form";

import { accountQueries } from "@/apis/account/queries";
import { queryClient } from "@/apis/queryClient";
import { Drawer } from "@/components/common/drawer/Drawer";
import { DrawerFallback } from "@/components/common/drawer/DrawerFallback";
import { EditingActions } from "@/components/common/drawer/EditingActions";
import { useEditableDrawer } from "@/components/common/drawer/useEditableDrawer";
import { ViewingActions } from "@/components/common/drawer/ViewingActions";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { useEditAccountMutation } from "@/hooks/account/useEditAccountMutation";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";

import { AccountFields } from "./AccountFields";
import { accountEditFormSchema, toAccountEditFormValues, toEditAccountRequest } from "./schemas";

function isAccountNotFoundError(error: unknown) {
  return hasErrorCode(error, "ADMIN-1");
}

interface AccountDrawerProps {
  memberId: number;
  canEdit: boolean;
  isSelf: boolean;
  open: boolean;
  onClose: () => void;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

export function AccountDrawer({
  memberId,
  canEdit,
  isSelf,
  open,
  onClose,
  fallbackFocusRef,
}: AccountDrawerProps) {
  const { data, error, errorUpdatedAt, refetch } = useQuery({
    ...accountQueries.detail(memberId),
    enabled: open,
  });
  const detailLoading = useDelayedLoading(open && !data && !error);
  const isNotFound = isAccountNotFoundError(error);
  const form = useForm({
    resolver: zodResolver(accountEditFormSchema),
    values: data && toAccountEditFormValues(data),
    resetOptions: { keepDirtyValues: true },
  });
  const { mutateAsync: editAccount, isPending: isSaving } = useEditAccountMutation();
  const drawer = useEditableDrawer({
    form,
    saveDialogContent: DIALOG_CONTENT.saveAccount,
    discardDialogContent: DIALOG_CONTENT.discardAccountChanges,
    isSaving,
    onSave: (values) => editAccount({ memberId, body: toEditAccountRequest(values) }),
    onClose,
    isDeletedError: isAccountNotFoundError,
  });

  useEffect(() => {
    if (isNotFound) void queryClient.invalidateQueries({ queryKey: accountQueries.lists() });
  }, [isNotFound, errorUpdatedAt]);

  return (
    <Drawer
      open={open}
      onOpenChange={(open) => {
        if (!open) drawer.closeDrawer();
      }}
      onCloseComplete={drawer.resetEditing}
      title={data ? (data.name ?? data.email) : "관리자 계정"}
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
            disabled={!canEdit || !data || detailLoading.isLoading || isNotFound}
            editButtonRef={drawer.editButtonRef}
            onEdit={drawer.startEditing}
          />
        )
      }
    >
      {data && !isNotFound && !detailLoading.isLoading ? (
        <FormProvider {...form}>
          <form>
            <fieldset disabled={isSaving} className="min-w-0">
              <AccountFields email={data.email} isEditing={drawer.isEditing} isSelf={isSelf} />
            </fieldset>
          </form>
        </FormProvider>
      ) : (
        <DrawerFallback
          loading={detailLoading}
          error={error}
          emptyMessage={isNotFound ? EMPTY_STATE_CONTENT.accountNotFound : undefined}
          loadFailedMessage={EMPTY_STATE_CONTENT.accountLoadFailed}
          onRetry={() => void refetch()}
        />
      )}
    </Drawer>
  );
}
