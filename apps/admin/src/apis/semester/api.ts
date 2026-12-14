import type { operations } from "@ject/api-types/admin";

import { coreHttpClient, httpClient } from "@/apis/httpClient";

import { semesterEventsSchema, type SemesterEventType, semestersSchema } from "./schemas";

export type EditSemesterEventsRequest =
  operations["editEvents"]["requestBody"]["content"]["application/json"];

export const semesterApi = {
  getSemesters: async () => {
    const { data } = await coreHttpClient.GET("/semesters");

    return semestersSchema.parse(data).semesterResponses;
  },

  getEvents: async (semesterId: number, type: SemesterEventType) => {
    const { data } = await httpClient.GET("/admin/semesters/{semesterId}/events", {
      params: { path: { semesterId }, query: { type } },
    });

    return semesterEventsSchema.parse(data).events;
  },

  editEvents: async (semesterId: number, body: EditSemesterEventsRequest) => {
    await httpClient.POST("/admin/semesters/{semesterId}/events", {
      params: { path: { semesterId } },
      body,
    });
  },

  deleteEvent: async (semesterId: number, semesterEventId: number) => {
    await httpClient.DELETE("/admin/semesters/{semesterId}/events/{semesterEventId}", {
      params: { path: { semesterId, semesterEventId } },
    });
  },
} as const;
