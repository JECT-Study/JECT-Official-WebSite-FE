import { type RefObject, useEffect } from "react";

import { hasErrorCode } from "@ject/api-client";
import { useQuery } from "@tanstack/react-query";
import { FormProvider, useForm } from "react-hook-form";

import { memberQueries } from "@/apis/member/queries";
import { queryClient } from "@/apis/queryClient";
import { Drawer } from "@/components/common/drawer/Drawer";
import { DrawerFallback } from "@/components/common/drawer/DrawerFallback";
import { EMPTY_STATE_CONTENT } from "@/constants/emptyState";
import { useDelayedLoading } from "@/hooks/useDelayedLoading";

import { ActivityFields } from "./ActivityFields";
import { BasicInfoFields } from "./BasicInfoFields";
import { type SemesterMemberFormValues, toSemesterMemberFormValues } from "./schemas";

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
  const form = useForm<SemesterMemberFormValues>({
    values: data && toSemesterMemberFormValues(data),
  });

  useEffect(() => {
    if (isDeleted) void queryClient.invalidateQueries({ queryKey: memberQueries.lists() });
  }, [isDeleted, errorUpdatedAt]);

  return (
    <Drawer
      open={open}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="일반 구성원"
      fallbackFocusRef={fallbackFocusRef}
    >
      {data && !isDeleted && !detailLoading.isLoading ? (
        <FormProvider {...form}>
          <form>
            <BasicInfoFields team={data.team} />
            <ActivityFields />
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
