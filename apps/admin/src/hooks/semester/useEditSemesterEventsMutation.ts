import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { memberQueries } from "@/apis/member/queries";
import { queryClient } from "@/apis/queryClient";
import { type EditSemesterEventsRequest, semesterApi } from "@/apis/semester/api";
import { semesterQueries } from "@/apis/semester/queries";
import type { SemesterEventType } from "@/apis/semester/schemas";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

export interface SemesterEventsChanges {
  deletedIds: number[];
  created: NonNullable<EditSemesterEventsRequest["created"]>;
  updated: NonNullable<EditSemesterEventsRequest["updated"]>;
}

interface EditSemesterEventsVariables extends SemesterEventsChanges {
  semesterId: number;
  type: SemesterEventType;
}

async function editSemesterEvents({
  semesterId,
  type,
  deletedIds,
  created,
  updated,
}: EditSemesterEventsVariables) {
  const deleteResults = await Promise.allSettled(
    deletedIds.map((id) => semesterApi.deleteEvent(semesterId, id))
  );
  const failedDelete = deleteResults.find((result) => result.status === "rejected");
  if (failedDelete) throw failedDelete.reason;
  if (created.length === 0 && updated.length === 0) return;

  await semesterApi.editEvents(semesterId, {
    type,
    created: created.length > 0 ? created : undefined,
    updated: updated.length > 0 ? updated : undefined,
  });
}

async function invalidateSemesterEvents(semesterId: number) {
  const queryKeys = [semesterQueries.eventLists(semesterId), memberQueries.details()];
  await Promise.all(queryKeys.map((queryKey) => queryClient.cancelQueries({ queryKey })));
  await Promise.all(queryKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
}

export function useEditSemesterEventsMutation() {
  return useMutation({
    mutationFn: editSemesterEvents,
    onSuccess: async (_, { semesterId }) => {
      await invalidateSemesterEvents(semesterId);
      showToast(TOAST_CONTENT.semesterEventsEdited);
    },
    onError: async (error, { semesterId }) => {
      await invalidateSemesterEvents(semesterId);
      if (hasErrorCode(error, "SEMESTER-3") || hasErrorCode(error, "SEMESTER-5")) {
        showToast(TOAST_CONTENT.semesterEventsOutdated);
        return;
      }
      showToast(TOAST_CONTENT.editSemesterEventsFailed);
    },
  });
}
