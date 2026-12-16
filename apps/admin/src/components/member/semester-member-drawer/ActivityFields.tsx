import { useFormContext } from "react-hook-form";

import type { EventParticipation } from "@/apis/member/schemas";
import { MemberTextField } from "@/components/member/member-fields/MemberTextField";
import {
  EVENT_PARTICIPATION_STATUSES,
  PARTICIPATION_STATUS_LABELS,
  SURVEY_PARTICIPATION_STATUSES,
} from "@/constants/member";
import { toOptions } from "@/utils/toOptions";

import { EventParticipationField } from "./EventParticipationField";
import { MAX_REVIEW_LENGTH, type SemesterMemberFormValues } from "./schemas";

const EVENT_PARTICIPATION_OPTIONS = toOptions(
  EVENT_PARTICIPATION_STATUSES,
  PARTICIPATION_STATUS_LABELS
);
const SURVEY_PARTICIPATION_OPTIONS = toOptions(
  SURVEY_PARTICIPATION_STATUSES,
  PARTICIPATION_STATUS_LABELS
);

interface ActivityFieldsProps {
  isEditing: boolean;
  memberActivityId: number;
  events: EventParticipation[];
  surveys: EventParticipation[];
}

export function ActivityFields({
  isEditing,
  memberActivityId,
  events,
  surveys,
}: ActivityFieldsProps) {
  const { control } = useFormContext<SemesterMemberFormValues>();

  return (
    <div className="flex flex-col gap-16 px-margin-lg py-28">
      {events.length > 0 && (
        <section className="flex flex-col gap-12">
          <h3 className="text-label-md font-label-bold text-object-bold">필수 행사 참석 여부</h3>
          <div className="grid grid-cols-1 items-start gap-12 tablet:grid-cols-2">
            {events.map((event) => (
              <EventParticipationField
                key={event.semesterEventId}
                memberActivityId={memberActivityId}
                event={event}
                options={EVENT_PARTICIPATION_OPTIONS}
                placeholder="참석 여부를 선택해주세요"
              />
            ))}
          </div>
        </section>
      )}
      {surveys.length > 0 && (
        <section className="flex flex-col gap-12">
          <h3 className="text-label-md font-label-bold text-object-bold">만족도 조사 참여 여부</h3>
          <div className="grid grid-cols-1 items-start gap-12 tablet:grid-cols-2">
            {surveys.map((survey) => (
              <EventParticipationField
                key={survey.semesterEventId}
                memberActivityId={memberActivityId}
                event={survey}
                options={SURVEY_PARTICIPATION_OPTIONS}
                placeholder="참여 여부를 선택해주세요"
              />
            ))}
          </div>
        </section>
      )}
      <section className="flex flex-col gap-12">
        <h3 className="text-label-md font-label-bold text-object-bold">활동 리뷰 제출 관리</h3>
        <div className="flex flex-col gap-12">
          <MemberTextField
            control={control}
            name="firstReview"
            label="1차"
            placeholder="URL을 입력해주세요"
            type="url"
            maxLength={MAX_REVIEW_LENGTH}
            readonly={!isEditing}
          />
          <MemberTextField
            control={control}
            name="secondReview"
            label="2차"
            placeholder="URL을 입력해주세요"
            type="url"
            maxLength={MAX_REVIEW_LENGTH}
            readonly={!isEditing}
          />
        </div>
      </section>
    </div>
  );
}
