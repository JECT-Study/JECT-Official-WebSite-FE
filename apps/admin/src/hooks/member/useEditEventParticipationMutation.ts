import { hasErrorCode } from "@ject/api-client";
import { useMutation } from "@tanstack/react-query";

import { type EditEventParticipationRequest, memberApi } from "@/apis/member/api";
import { memberQueries } from "@/apis/member/queries";
import type { EventParticipation, SemesterMemberDetail } from "@/apis/member/schemas";
import { queryClient } from "@/apis/queryClient";
import { TOAST_CONTENT } from "@/constants/toast";
import { showToast } from "@/utils/showToast";

interface EditEventParticipationVariables {
  memberActivityId: number;
  body: EditEventParticipationRequest;
}

function applyParticipation(
  member: SemesterMemberDetail,
  { semesterEventId, participationStatus = null }: EditEventParticipationRequest
): SemesterMemberDetail {
  const update = (events: EventParticipation[]) =>
    events.map((event) =>
      event.semesterEventId === semesterEventId ? { ...event, participationStatus } : event
    );

  return { ...member, events: update(member.events), surveys: update(member.surveys) };
}

async function invalidateSemesterMember(memberActivityId: number) {
  const { queryKey } = memberQueries.semesterDetail(memberActivityId);
  await queryClient.cancelQueries({ queryKey });
  await queryClient.invalidateQueries({ queryKey });
}

export function useEditEventParticipationMutation() {
  return useMutation({
    mutationFn: ({ memberActivityId, body }: EditEventParticipationVariables) =>
      memberApi.editEventParticipation(memberActivityId, body),
    onSuccess: async (_, { memberActivityId, body }) => {
      const { queryKey } = memberQueries.semesterDetail(memberActivityId);
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData(queryKey, (member) => member && applyParticipation(member, body));
      void queryClient.invalidateQueries({ queryKey });
      showToast(TOAST_CONTENT.eventParticipationEdited);
    },
    onError: async (error, { memberActivityId }) => {
      if (hasErrorCode(error, "MEMBER-16")) {
        await invalidateSemesterMember(memberActivityId);
        showToast(TOAST_CONTENT.membersAlreadyDeleted);
        return;
      }
      if (hasErrorCode(error, "SEMESTER-3")) {
        await invalidateSemesterMember(memberActivityId);
        showToast(TOAST_CONTENT.eventParticipationOutdated);
        return;
      }
      showToast(TOAST_CONTENT.editEventParticipationFailed);
    },
  });
}
