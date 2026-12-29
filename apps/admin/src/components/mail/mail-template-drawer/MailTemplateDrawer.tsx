import { type RefObject, useEffect } from "react";

import { hasErrorCode } from "@ject/api-client";
import { useQuery } from "@tanstack/react-query";

import { mailQueries } from "@/apis/mail/queries";
import { queryClient } from "@/apis/queryClient";
import { Drawer } from "@/components/common/drawer/Drawer";
import { DrawerFallback } from "@/components/common/drawer/DrawerFallback";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";

import { MailTemplateFields } from "./MailTemplateFields";

interface MailTemplateDrawerProps {
  templateId: number;
  open: boolean;
  onClose: () => void;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

export function MailTemplateDrawer({
  templateId,
  open,
  onClose,
  fallbackFocusRef,
}: MailTemplateDrawerProps) {
  const { data, error, errorUpdatedAt, refetch } = useQuery({
    ...mailQueries.templateDetail(templateId),
    enabled: open,
  });
  const detailLoading = useDelayedLoading(open && !data && !error);
  const isDeleted = hasErrorCode(error, "MAIL-1");

  useEffect(() => {
    if (isDeleted) void queryClient.invalidateQueries({ queryKey: mailQueries.templateLists() });
  }, [isDeleted, errorUpdatedAt]);

  return (
    <Drawer
      open={open}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={data?.name ?? "메일 템플릿"}
      maxWidth={840}
      fallbackFocusRef={fallbackFocusRef}
    >
      {data && !isDeleted && !detailLoading.isLoading ? (
        <MailTemplateFields template={data} />
      ) : (
        <DrawerFallback
          loading={detailLoading}
          error={error}
          emptyMessage={isDeleted ? EMPTY_STATE_CONTENT.mailTemplateDeleted : undefined}
          loadFailedMessage={EMPTY_STATE_CONTENT.mailTemplateLoadFailed}
          onRetry={() => void refetch()}
        />
      )}
    </Drawer>
  );
}
