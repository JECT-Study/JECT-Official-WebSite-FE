import { z } from "zod";

import type { SemesterEvent } from "@/apis/semester/schemas";
import type { SemesterEventsChanges } from "@/hooks/semester/useEditSemesterEventsMutation";

export const MAX_SEMESTER_EVENTS = 10;

const MAX_EVENT_NAME_LENGTH = 25;

export const semesterEventsFormSchema = z.object({
  events: z
    .array(
      z.object({
        eventId: z.number().nullable(),
        name: z
          .string()
          .trim()
          .min(1, "필드명을 입력해주세요")
          .max(MAX_EVENT_NAME_LENGTH, "공백 포함 최대 25자까지 입력 가능해요"),
      })
    )
    .max(MAX_SEMESTER_EVENTS),
});

export type SemesterEventsFormValues = z.infer<typeof semesterEventsFormSchema>;

export function toSemesterEventsFormValues(events: SemesterEvent[]): SemesterEventsFormValues {
  return {
    events: events.map(({ id, name }) => ({ eventId: id, name })),
  };
}

export function toSemesterEventsChanges(
  savedEvents: SemesterEvent[],
  { events }: SemesterEventsFormValues
): SemesterEventsChanges {
  const keptIds = new Set(events.flatMap(({ eventId }) => (eventId === null ? [] : [eventId])));
  const savedNames = new Map(savedEvents.map(({ id, name }) => [id, name]));

  return {
    deletedIds: savedEvents.filter(({ id }) => !keptIds.has(id)).map(({ id }) => id),
    created: events.filter(({ eventId }) => eventId === null).map(({ name }) => ({ name })),
    updated: events.flatMap(({ eventId, name }) =>
      eventId !== null && savedNames.get(eventId) !== name ? [{ id: eventId, name }] : []
    ),
  };
}
