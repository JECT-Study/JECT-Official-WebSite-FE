import { z } from "zod";

import type { EditAccountRequest } from "@/apis/account/api";
import type { Account } from "@/apis/account/schemas";
import { ACCOUNT_ROLES } from "@/constants/account";

export const MAX_NAME_LENGTH = 20;

export const accountEditFormSchema = z.object({
  name: z.string().max(MAX_NAME_LENGTH, `${MAX_NAME_LENGTH}자 이하로 입력해주세요.`),
  role: z.enum(ACCOUNT_ROLES, "계정 유형을 선택해주세요."),
  active: z.boolean(),
});

export type AccountEditFormValues = z.input<typeof accountEditFormSchema>;
type AccountEditFormOutput = z.output<typeof accountEditFormSchema>;

export function toAccountEditFormValues({ name, role, status }: Account): AccountEditFormValues {
  return { name: name ?? "", role, active: status === "ACTIVE" };
}

export function toEditAccountRequest({
  name,
  role,
  active,
}: AccountEditFormOutput): EditAccountRequest {
  return { name: name.trim() === "" ? null : name, role, active };
}
