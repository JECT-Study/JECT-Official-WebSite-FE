import type { operations } from "@ject/api-types/admin";

import { httpClient } from "@/apis/httpClient";

import { mailTemplatePageSchema, mailTemplateSchema } from "./schemas";

export type MailTemplatesParams = NonNullable<operations["searchScenarios"]["parameters"]["query"]>;

export const mailApi = {
  getTemplates: async (query: MailTemplatesParams) => {
    const { data } = await httpClient.GET("/admin/mails/scenarios", { params: { query } });

    return mailTemplatePageSchema.parse(data);
  },

  getTemplate: async (scenarioId: number) => {
    const { data } = await httpClient.GET("/admin/mails/scenarios/{scenarioId}", {
      params: { path: { scenarioId } },
    });

    return mailTemplateSchema.parse(data);
  },
} as const;
