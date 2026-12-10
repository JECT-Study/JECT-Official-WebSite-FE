import { httpClient } from "@/apis/httpClient";
import { ACCOUNT_PAGE_SIZE, type AccountRole, type AccountStatus } from "@/constants/account";

import { accountPageSchema } from "./schemas";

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

  deactivateAccounts: async (memberIds: number[]) => {
    await httpClient.PATCH("/admin/accounts/members/active", {
      body: memberIds.map((memberId) => ({ memberId })),
    });
  },
} as const;
