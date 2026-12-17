import { z } from "zod";

import type { CreateAccountRequest } from "@/apis/account/api";
import { ACCOUNT_ROLES, type AccountRole } from "@/constants/account";

export const MAX_EMAIL_LENGTH = 30;
export const MAX_NAME_LENGTH = 20;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 64;

const PASSWORD_LENGTH_MESSAGE = `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상 ${MAX_PASSWORD_LENGTH}자 이하로 입력해주세요.`;

const accountCreateFieldsSchema = z.object({
  email: z
    .string()
    .min(1, "이메일을 입력해주세요.")
    .max(MAX_EMAIL_LENGTH, "올바른 이메일 형식으로 입력해주세요.")
    .pipe(z.email("올바른 이메일 형식으로 입력해주세요.")),
  // 입력한 값을 그대로 보내도록 trim하지 않고, 공백만 입력한 경우만 빈 값으로 본다.
  password: z
    .string()
    .refine((value) => value.trim() !== "", { message: "비밀번호를 입력해주세요.", abort: true })
    .min(MIN_PASSWORD_LENGTH, PASSWORD_LENGTH_MESSAGE)
    .max(MAX_PASSWORD_LENGTH, PASSWORD_LENGTH_MESSAGE),
  passwordConfirm: z.string().min(1, "비밀번호를 한 번 더 입력해주세요."),
  name: z.string().max(MAX_NAME_LENGTH, `${MAX_NAME_LENGTH}자 이하로 입력해주세요.`),
  role: z
    .enum(ACCOUNT_ROLES)
    .nullable()
    .refine((role): role is AccountRole => role !== null, "계정 유형을 선택해주세요."),
  active: z.boolean(),
});

const passwordPairSchema = accountCreateFieldsSchema.pick({
  password: true,
  passwordConfirm: true,
});

export const accountCreateFormSchema = accountCreateFieldsSchema.refine(
  ({ password, passwordConfirm }) => password === passwordConfirm,
  {
    message: "비밀번호가 일치하지 않습니다.",
    path: ["passwordConfirm"],
    // 다른 항목에 오류가 있어도 추가하기를 누른 시점에 불일치를 함께 안내한다.
    when: ({ value }) => passwordPairSchema.safeParse(value).success,
  }
);

export type AccountCreateFormValues = z.input<typeof accountCreateFormSchema>;
type AccountCreateFormOutput = z.output<typeof accountCreateFormSchema>;

export const ACCOUNT_CREATE_DEFAULT_VALUES: AccountCreateFormValues = {
  email: "",
  password: "",
  passwordConfirm: "",
  name: "",
  role: null,
  active: true,
};

// TODO: 생성 API가 active를 받으면 요청에 포함한다.
export function toCreateAccountRequest({
  email,
  password,
  name,
  role,
}: AccountCreateFormOutput): CreateAccountRequest {
  return { email, password, name: name.trim() === "" ? null : name, role };
}
