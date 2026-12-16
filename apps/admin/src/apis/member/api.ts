import type { operations } from "@ject/api-types/admin";

import { httpClient } from "@/apis/httpClient";

import {
  deletedMembersCountSchema,
  makersMemberDetailSchema,
  makersMemberPageSchema,
  semesterMemberDetailSchema,
  semesterMemberPageSchema,
  supportersMemberDetailSchema,
  supportersMemberPageSchema,
  teamsSchema,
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

export type CreateSemesterMemberRequest = NonNullable<
  operations["createAdminMemberSemester"]["requestBody"]
>["content"]["application/json"];

export type CreateMakersMemberRequest = NonNullable<
  operations["createAdminMemberMakers"]["requestBody"]
>["content"]["application/json"];

export type CreateSupportersMemberRequest = NonNullable<
  operations["createAdminMemberSupporters"]["requestBody"]
>["content"]["application/json"];

export type EditSemesterMemberRequest = NonNullable<
  operations["editAdminMemberSemester"]["requestBody"]
>["content"]["application/json"];

export type EditEventParticipationRequest = NonNullable<
  operations["editEventParticipation"]["requestBody"]
>["content"]["application/json"];

export type EditMakersMemberRequest = NonNullable<
  operations["editAdminMemberMakers"]["requestBody"]
>["content"]["application/json"];

export type EditSupportersMemberRequest = NonNullable<
  operations["editAdminMemberSupporters"]["requestBody"]
>["content"]["application/json"];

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

  getTeams: async (semesterId: number) => {
    const { data } = await httpClient.GET("/admin/members/semester/teams", {
      params: { query: { semesterId } },
    });

    return teamsSchema.parse(data);
  },

  getSemesterMember: async (memberActivityId: number) => {
    const { data } = await httpClient.GET("/admin/members/semester/{memberActivityId}", {
      params: { path: { memberActivityId } },
    });

    return semesterMemberDetailSchema.parse(data);
  },

  createSemesterMember: async (body: CreateSemesterMemberRequest) => {
    await httpClient.POST("/admin/members/semester", { body });
  },

  editSemesterMember: async (memberActivityId: number, body: EditSemesterMemberRequest) => {
    await httpClient.PATCH("/admin/members/semester/{memberActivityId}", {
      params: { path: { memberActivityId } },
      body,
    });
  },

  editEventParticipation: async (memberActivityId: number, body: EditEventParticipationRequest) => {
    await httpClient.PATCH("/admin/members/semester/{memberActivityId}/event-participation", {
      params: { path: { memberActivityId } },
      body,
    });
  },

  getMakersMember: async (memberActivityId: number) => {
    const { data } = await httpClient.GET("/admin/members/makers/{memberActivityId}", {
      params: { path: { memberActivityId } },
    });

    return makersMemberDetailSchema.parse(data);
  },

  createMakersMember: async (body: CreateMakersMemberRequest) => {
    await httpClient.POST("/admin/members/makers", { body });
  },

  editMakersMember: async (memberActivityId: number, body: EditMakersMemberRequest) => {
    await httpClient.PATCH("/admin/members/makers/{memberActivityId}", {
      params: { path: { memberActivityId } },
      body,
    });
  },

  deleteMakersMember: async (memberActivityId: number) => {
    await httpClient.DELETE("/admin/members/makers/{memberActivityId}", {
      params: { path: { memberActivityId } },
    });
  },

  getSupportersMember: async (memberActivityId: number) => {
    const { data } = await httpClient.GET("/admin/members/supporters/{memberActivityId}", {
      params: { path: { memberActivityId } },
    });

    return supportersMemberDetailSchema.parse(data);
  },

  createSupportersMember: async (body: CreateSupportersMemberRequest) => {
    await httpClient.POST("/admin/members/supporters", { body });
  },

  editSupportersMember: async (memberActivityId: number, body: EditSupportersMemberRequest) => {
    await httpClient.PATCH("/admin/members/supporters/{memberActivityId}", {
      params: { path: { memberActivityId } },
      body,
    });
  },

  deleteSupportersMember: async (memberActivityId: number) => {
    await httpClient.DELETE("/admin/members/supporters/{memberActivityId}", {
      params: { path: { memberActivityId } },
    });
  },

  deleteSemesterMember: async (memberActivityId: number) => {
    await httpClient.DELETE("/admin/members/semester/{memberActivityId}", {
      params: { path: { memberActivityId } },
    });
  },

  deleteSemesterMembers: async (memberActivityIds: number[]) => {
    const { data } = await httpClient.DELETE("/admin/members/semester", {
      body: { memberActivityIds },
    });

    return deletedMembersCountSchema.parse(data);
  },

  deleteMakersMembers: async (memberActivityIds: number[]) => {
    const { data } = await httpClient.DELETE("/admin/members/makers", {
      body: { memberActivityIds },
    });

    return deletedMembersCountSchema.parse(data);
  },

  deleteSupportersMembers: async (memberActivityIds: number[]) => {
    const { data } = await httpClient.DELETE("/admin/members/supporters", {
      body: { memberActivityIds },
    });

    return deletedMembersCountSchema.parse(data);
  },
} as const;
