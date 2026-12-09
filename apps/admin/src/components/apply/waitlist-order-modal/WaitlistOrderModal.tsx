import { useState } from "react";

import { hasErrorCode } from "@ject/api-client";
import { showDialog } from "@ject/ui/dialog";
import { BlockButton, EmptyState, IconButton, Spinner } from "@jects/jds";
import { useQuery } from "@tanstack/react-query";
import { Dialog } from "radix-ui";

import { applyQueries } from "@/apis/apply/queries";
import type { WaitlistOrder } from "@/apis/apply/schemas";
import { LoadErrorState } from "@/components/common/load-error-state/LoadErrorState";
import { DIALOG_CONTENT } from "@/constants/dialog";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { useEditWaitlistOrderMutation } from "@/hooks/apply/useEditWaitlistOrderMutation";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";
import { useDialogOpenerFocus } from "@/hooks/useDialogOpenerFocus";
import { cn } from "@/utils/cn";

import { WaitlistOrderTable } from "./WaitlistOrderTable";

interface FallbackStateProps {
  isEmpty: boolean;
  error: Error | null;
  onRetry: () => void;
}

function FallbackState({ isEmpty, error, onRetry }: FallbackStateProps) {
  if (isEmpty) {
    return <EmptyState className="w-full" {...EMPTY_STATE_CONTENT.waitlistOrdersEmpty} />;
  }
  if (error) {
    return (
      <LoadErrorState
        className="w-full"
        {...EMPTY_STATE_CONTENT.waitlistOrdersLoadFailed}
        onRetry={onRetry}
      />
    );
  }
  return null;
}

interface WaitlistOrderModalProps {
  recruitId: number;
  open: boolean;
  onClose: () => void;
}

export function WaitlistOrderModal({ recruitId, open, onClose }: WaitlistOrderModalProps) {
  const openerFocus = useDialogOpenerFocus();
  const { data, error, refetch } = useQuery({
    ...applyQueries.waitlistOrders(recruitId),
    enabled: open,
  });
  // 드래그하기 전에는 조회 결과를, 드래그한 뒤에는 바꾼 순서를 보여 준다.
  const [reorderedOrders, setReorderedOrders] = useState<WaitlistOrder[] | null>(null);
  const orders = reorderedOrders ?? data?.content ?? [];
  const ordersLoading = useDelayedLoading(open && !data && !error);
  const isOrderChanged = orders.some(
    ({ applyId }, index) => applyId !== data?.content[index]?.applyId
  );

  const { mutateAsync: editWaitlistOrder, isPending: isSaving } = useEditWaitlistOrderMutation();

  const close = () => {
    setReorderedOrders(null);
    onClose();
  };

  const confirmClose = () => {
    if (isSaving) return;
    if (!isOrderChanged) return close();
    void showDialog(DIALOG_CONTENT.discardWaitlistOrderChanges, { onSecondaryClick: close });
  };

  const openSaveDialog = () => {
    const applyIds = orders.map(({ applyId }) => applyId);
    void showDialog(DIALOG_CONTENT.saveWaitlistOrder, {
      onPrimaryClick: () =>
        editWaitlistOrder(
          { recruitId, applyIds },
          {
            onSuccess: close,
            onError: (error) => {
              if (hasErrorCode(error, "APPLY-17")) setReorderedOrders(null);
            },
          }
        ),
    });
  };

  return (
    <Dialog.Root open={open} onOpenChange={(nextOpen) => !nextOpen && confirmClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-curtain fixed inset-0 z-raised bg-curtain-static-dim" />
        <Dialog.Content
          onInteractOutside={(event) => event.preventDefault()}
          {...openerFocus}
          className="sheet-curtain fixed top-1/2 left-1/2 z-raised flex h-[min(720px,calc(100dvh-2rem))] w-[696px] max-w-[calc(100%-2rem)] -translate-1/2 flex-col rounded-12 bg-surface-static-shallow"
        >
          <div className="flex items-center gap-16 px-margin-xl pt-24 pb-8">
            <div className="flex min-w-0 flex-1 items-center gap-12">
              <Dialog.Title className="text-title-2 font-title-subtle text-object-boldest">
                예비번호 리스트 조정
              </Dialog.Title>
              <span className="text-label-sm font-label-normal text-object-bold">
                {data && !ordersLoading.isLoading ? `${data.totalCount}개의 항목` : null}
              </span>
            </div>
            <Dialog.Close asChild>
              <IconButton hierarchy="tertiary" size="2xl" icon="x" disabled={isSaving} />
            </Dialog.Close>
          </div>
          <Dialog.Description className="px-margin-xl pt-4 pb-16 text-label-md font-label-normal text-object-bold">
            드래그로 예비번호 순서를 변경할 수 있어요.
          </Dialog.Description>
          <div className="flex min-h-0 flex-1 flex-col items-center gap-16 px-margin-xl pt-8 pb-24">
            {orders.length > 0 && !ordersLoading.isLoading ? (
              <>
                <WaitlistOrderTable
                  className="min-h-0 w-full"
                  orders={orders}
                  onReorder={(updater) => !isSaving && setReorderedOrders(updater(orders))}
                />
                <div className="mt-auto flex gap-16">
                  <Dialog.Close asChild>
                    <BlockButton
                      hierarchy="secondary"
                      variant="outlined"
                      size="md"
                      disabled={isSaving}
                    >
                      취소
                    </BlockButton>
                  </Dialog.Close>
                  <BlockButton
                    size="md"
                    disabled={!isOrderChanged || isSaving}
                    onClick={openSaveDialog}
                  >
                    변경사항 저장
                  </BlockButton>
                </div>
              </>
            ) : ordersLoading.isLoading ? (
              <div className="flex flex-1 items-center">
                <Spinner size="xl" className={cn(!ordersLoading.isVisible && "invisible")} />
              </div>
            ) : (
              <div className="flex w-full flex-1 items-center">
                <FallbackState
                  isEmpty={data !== undefined}
                  error={error}
                  onRetry={() => void refetch()}
                />
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
