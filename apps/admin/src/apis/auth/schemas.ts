import type { components } from "@ject/api-types/admin";
import { z } from "zod";

type Schemas = components["schemas"];

// 스펙에는 없지만 서버가 이름이 없는 계정에 null을 내려준다.
interface AuthInfoSpec extends Omit<Schemas["AdminLoginResponse"], "name"> {
  name?: string | null;
}

export const authInfoSchema = z.object({
  memberId: z.number(),
  name: z.string().nullable(),
  isAdmin: z.boolean(),
}) satisfies z.ZodType<AuthInfoSpec>;

export type AuthInfo = z.infer<typeof authInfoSchema>;
