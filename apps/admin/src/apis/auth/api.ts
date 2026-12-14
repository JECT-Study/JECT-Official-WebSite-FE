import type { components } from "@ject/api-types/admin";

import { httpClient } from "@/apis/httpClient";

import { authInfoSchema } from "./schemas";

type LoginRequest = components["schemas"]["AdminLoginRequest"];

export const authApi = {
  login: async (body: LoginRequest) => {
    const { data } = await httpClient.POST("/admin-auth/login", { body });

    return authInfoSchema.parse(data);
  },

  logout: async () => {
    await httpClient.POST("/admin-auth/logout");
  },

  getAuthInfo: async () => {
    const { data } = await httpClient.GET("/admin-auth/me");

    return authInfoSchema.parse(data);
  },
} as const;
