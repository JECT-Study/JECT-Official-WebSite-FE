import { coreHttpClient } from "@/apis/httpClient";

import { semestersSchema } from "./schemas";

export const semesterApi = {
  getSemesters: async () => {
    const { data } = await coreHttpClient.GET("/semesters");

    return semestersSchema.parse(data).semesterResponses;
  },
} as const;
