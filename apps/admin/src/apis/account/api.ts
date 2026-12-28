import type { components } from "@ject/api-types/admin";

import { httpClient } from "@/apis/httpClient";
import { ACCOUNT_PAGE_SIZE, type AccountRole, type AccountStatus } from "@/constants/account";

import { accountPageSchema, accountSchema } from "./schemas";

export type CreateAccountRequest = components["schemas"]["AdminAccountCreateRequest"];
export type EditAccountRequest = components["schemas"]["AdminAccountUpdateRequest"];

export interface AccountListParams {
  roles: AccountRole[];
  statuses: AccountStatus[];
  cursor?: number;
}

export const accountApi = {
  getAccounts: async ({ roles, statuses, cursor }: AccountListParams) => {
    const { data } = await httpClient.GET("/admin/accounts", {
      params: {
        query: {
          ...(roles.length > 0 && { roles }),
          ...(statuses.length > 0 && { statuses }),
          cursor,
          size: ACCOUNT_PAGE_SIZE,
        },
      },
    });

    return accountPageSchema.parse(data);
  },

  getAccount: async (memberId: number) => {
    const { data } = await httpClient.GET("/admin/accounts/{memberId}", {
      params: { path: { memberId } },
    });

    return accountSchema.parse(data);
  },

  createAccount: async (body: CreateAccountRequest) => {
    await httpClient.POST("/admin/accounts", { body });
  },

  editAccount: async (memberId: number, body: EditAccountRequest) => {
    await httpClient.PATCH("/admin/accounts/{memberId}", {
      params: { path: { memberId } },
      body,
    });
  },

  deactivateAccounts: async (memberIds: number[]) => {
    await httpClient.PATCH("/admin/accounts/members/active", {
      body: memberIds.map((memberId) => ({ memberId })),
    });
  },
} as const;
