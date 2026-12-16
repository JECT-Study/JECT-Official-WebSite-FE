import { SelectField, type SelectOption } from "@jects/jds";

import type { EventParticipation, ParticipationStatus } from "@/apis/member/schemas";
import { useEditEventParticipationMutation } from "@/hooks/member/useEditEventParticipationMutation";

interface ParticipationStatusOption extends SelectOption {
  value: ParticipationStatus;
}

interface EventParticipationFieldProps {
  memberActivityId: number;
  event: EventParticipation;
  options: ParticipationStatusOption[];
  placeholder: string;
}

export function EventParticipationField({
  memberActivityId,
  event,
  options,
  placeholder,
}: EventParticipationFieldProps) {
  const { mutate: editParticipation, isPending, variables } = useEditEventParticipationMutation();
  const participationStatus = isPending
    ? variables.body.participationStatus
    : event.participationStatus;

  return (
    <SelectField>
      <SelectField.Label>{event.name}</SelectField.Label>
      <SelectField.Input
        options={options}
        placeholder={placeholder}
        value={participationStatus ?? null}
        disabled={isPending}
        onChange={(nextValue) => {
          const option = options.find(({ value }) => value === nextValue);
          if (!option) return;
          editParticipation({
            memberActivityId,
            body: { semesterEventId: event.semesterEventId, participationStatus: option.value },
          });
        }}
      />
    </SelectField>
  );
}
