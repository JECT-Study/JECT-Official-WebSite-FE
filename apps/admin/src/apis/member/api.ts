import type { operations } from "@ject/api-types/admin";

import { httpClient } from "@/apis/httpClient";

import {
  makersMemberPageSchema,
  semesterMemberPageSchema,
  supportersMemberPageSchema,
} from "./schemas";

export type SemesterMembersCondition = NonNullable<
  operations["searchAdminMemberSemesterList"]["parameters"]["query"]
>;

export type MakersMembersParams = NonNullable<
  operations["getAdminMemberMakersList"]["parameters"]["query"]
>;

export type SupportersMembersParams = NonNullable<
  operations["getAdminMemberSupportersList"]["parameters"]["query"]
>;

export const memberApi = {
  getSemesterMembers: async (condition: SemesterMembersCondition) => {
    const { data } = await httpClient.GET("/admin/members/semester", {
      params: { query: condition },
    });

    return semesterMemberPageSchema.parse(data);
  },

  getMakersMembers: async (params: MakersMembersParams) => {
    const { data } = await httpClient.GET("/admin/members/makers", {
      params: { query: params },
    });

    return makersMemberPageSchema.parse(data);
  },

  getSupportersMembers: async (params: SupportersMembersParams) => {
    const { data } = await httpClient.GET("/admin/members/supporters", {
      params: { query: params },
    });

    return supportersMemberPageSchema.parse(data);
  },
} as const;
