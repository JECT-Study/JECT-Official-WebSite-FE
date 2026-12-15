import { z } from "zod";

export const MAX_NAME_LENGTH = 20;
export const MAX_EMAIL_LENGTH = 30;
export const MAX_ACTIVITY_CERT_NUMBER_LENGTH = 20;
export const MAX_MEMO_LENGTH = 100;

export function maxLengthMessage(maxLength: number) {
  return `${maxLength}자 이하로 입력해주세요.`;
}

export function requiredSelect<T extends z.ZodType>(schema: T, message: string) {
  return schema.nullable().superRefine((value, ctx) => {
    if (value === null) ctx.addIssue({ code: "custom", message });
  });
}

export function selectedValue<T extends z.ZodType>(schema: T, message: string) {
  return schema
    .nullable()
    .refine((value): value is NonNullable<z.output<T>> => value !== null, { message });
}

export const memberNameSchema = z
  .string()
  .min(1, "이름을 입력해주세요.")
  .max(MAX_NAME_LENGTH, maxLengthMessage(MAX_NAME_LENGTH))
  .regex(/^\S+$/, "공백 없이 입력해주세요.");

export const memberPhoneNumberSchema = z
  .string()
  .regex(/^010\d{8}$/, "올바른 휴대폰 번호를 입력해주세요.");

export const memberEmailSchema = z
  .string()
  .min(1, "이메일을 입력해주세요.")
  .max(MAX_EMAIL_LENGTH, maxLengthMessage(MAX_EMAIL_LENGTH))
  .pipe(z.email("올바른 형식의 이메일을 입력해주세요."));

export const activityCertNumberSchema = z
  .string()
  .max(MAX_ACTIVITY_CERT_NUMBER_LENGTH, maxLengthMessage(MAX_ACTIVITY_CERT_NUMBER_LENGTH));

export const memoSchema = z.string().max(MAX_MEMO_LENGTH, maxLengthMessage(MAX_MEMO_LENGTH));

const DATE_VALUE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isDateValue(value: string) {
  return DATE_VALUE_PATTERN.test(value);
}

export const optionalDateSchema = z
  .string()
  .refine((value) => value === "" || isDateValue(value), "유효한 날짜를 입력해주세요.");
