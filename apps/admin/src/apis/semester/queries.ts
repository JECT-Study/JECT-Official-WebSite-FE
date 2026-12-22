import { queryOptions, skipToken } from "@tanstack/react-query";

import { semesterApi } from "./api";
import type { SemesterEventType } from "./schemas";

export const semesterQueries = {
  all: () => ["semester"] as const,
  list: () =>
    queryOptions({
      queryKey: [...semesterQueries.all(), "list"],
      queryFn: semesterApi.getSemesters,
    }),
  eventLists: (semesterId: number | null) =>
    [...semesterQueries.all(), "events", semesterId] as const,
  events: (semesterId: number | null, type: SemesterEventType) =>
    queryOptions({
      queryKey: [...semesterQueries.eventLists(semesterId), type],
      queryFn: semesterId == null ? skipToken : () => semesterApi.getEvents(semesterId, type),
    }),
};
