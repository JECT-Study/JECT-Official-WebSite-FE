import type { components, operations } from "@ject/api-types/admin";

import { httpClient } from "@/apis/httpClient";

import {
  deletedMailTemplatesCountSchema,
  mailRecruitsSchema,
  mailTemplatePageSchema,
  mailTemplateSchema,
} from "./schemas";

export type MailTemplatesParams = NonNullable<operations["searchScenarios"]["parameters"]["query"]>;
export type CreateMailTemplateRequest = components["schemas"]["MailScenarioRequest"];
export type EditMailTemplateRequest = components["schemas"]["MailScenarioRequest"];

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

  createTemplate: async (body: CreateMailTemplateRequest) => {
    await httpClient.POST("/admin/mails/scenarios", { body });
  },

  editTemplate: async (scenarioId: number, body: EditMailTemplateRequest) => {
    await httpClient.PUT("/admin/mails/scenarios/{scenarioId}", {
      params: { path: { scenarioId } },
      body,
    });
  },

  deleteTemplate: async (scenarioId: number) => {
    await httpClient.DELETE("/admin/mails/scenarios/{scenarioId}", {
      params: { path: { scenarioId } },
    });
  },

  deleteTemplates: async (scenarioIds: number[]) => {
    const { data } = await httpClient.DELETE("/admin/mails/scenarios", { body: { scenarioIds } });

    return deletedMailTemplatesCountSchema.parse(data);
  },

  getRecruits: async () => {
    const { data } = await httpClient.GET("/admin/mails/recruits");

    return mailRecruitsSchema.parse(data);
  },
} as const;
