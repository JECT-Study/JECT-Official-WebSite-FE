import { z } from "zod";

import type { CreateMailTemplateRequest, EditMailTemplateRequest } from "@/apis/mail/api";
import {
  type MailTemplate,
  type MailTemplateCategory,
  mailTemplateCategorySchema,
  type MailTemplateType,
  mailTemplateTypeSchema,
} from "@/apis/mail/schemas";
import { getMailBodyLength } from "@/components/mail/mail-editor/getMailBodyLength";
import { MAIL_VARIABLES, MAX_MAIL_BODY_LENGTH } from "@/constants/mail";

const MIN_TEXT_LENGTH = 2;
export const MAX_TEMPLATE_NAME_LENGTH = 30;
export const MAX_MAIL_SUBJECT_LENGTH = 50;

const VARIABLE_PATTERN = /\{[A-Za-z0-9_]+\}/g;
const AVAILABLE_VARIABLES: string[] = Object.values(MAIL_VARIABLES).map(({ key }) => key);

function refineVariables(value: string, ctx: z.RefinementCtx) {
  if (/[{}]/.test(value.replace(VARIABLE_PATTERN, ""))) {
    ctx.addIssue({
      code: "custom",
      message: "변수 형식이 올바르지 않아요. {변수명} 형식으로 입력해주세요.",
    });
    return;
  }

  const unavailableVariables = new Set(
    value.match(VARIABLE_PATTERN)?.filter((variable) => !AVAILABLE_VARIABLES.includes(variable))
  );
  if (unavailableVariables.size > 0) {
    ctx.addIssue({
      code: "custom",
      message: `${[...unavailableVariables].join(", ")}는 사용할 수 없는 변수예요. ${AVAILABLE_VARIABLES.join(", ")}만 사용할 수 있어요.`,
    });
  }
}

function isMailBodyBlank(html: string) {
  const template = document.createElement("template");
  template.innerHTML = html;

  return template.content.textContent?.trim() === "";
}

export const mailTemplateFormSchema = z.object({
  name: z
    .string()
    .refine((value) => value.trim() !== "", { message: "템플릿명을 입력해주세요.", abort: true })
    .min(MIN_TEXT_LENGTH, `템플릿명은 최소 ${MIN_TEXT_LENGTH}자 이상 입력해주세요.`)
    .max(
      MAX_TEMPLATE_NAME_LENGTH,
      `템플릿명은 최대 ${MAX_TEMPLATE_NAME_LENGTH}자까지 입력할 수 있어요.`
    ),
  category: mailTemplateCategorySchema
    .nullable()
    .refine((value): value is MailTemplateCategory => value !== null, "수신 대상을 선택해주세요."),
  type: mailTemplateTypeSchema
    .nullable()
    .refine((value): value is MailTemplateType => value !== null, "안내 유형을 선택해주세요."),
  subjectTemplate: z
    .string()
    .refine((value) => value.trim() !== "", { message: "메일 제목을 입력해주세요.", abort: true })
    .min(MIN_TEXT_LENGTH, `메일 제목은 최소 ${MIN_TEXT_LENGTH}자 이상 입력해주세요.`)
    .max(
      MAX_MAIL_SUBJECT_LENGTH,
      `메일 제목은 최대 ${MAX_MAIL_SUBJECT_LENGTH}자까지 입력할 수 있어요.`
    )
    .superRefine(refineVariables),
  bodyTemplate: z
    .string()
    .refine((value) => !isMailBodyBlank(value), {
      message: "메일 본문을 입력해주세요.",
      abort: true,
    })
    .refine(
      (value) => getMailBodyLength(value) <= MAX_MAIL_BODY_LENGTH,
      `메일 본문은 최대 ${MAX_MAIL_BODY_LENGTH}자까지 입력할 수 있어요.`
    )
    .superRefine(refineVariables),
  active: z.boolean(),
}) satisfies z.ZodType<CreateMailTemplateRequest & EditMailTemplateRequest>;

export type MailTemplateFormValues = z.input<typeof mailTemplateFormSchema>;

export const MAIL_TEMPLATE_CREATE_DEFAULT_VALUES: MailTemplateFormValues = {
  name: "",
  category: null,
  type: null,
  subjectTemplate: "",
  bodyTemplate: "",
  active: true,
};

export function toMailTemplateFormValues({
  name,
  category,
  type,
  subjectTemplate,
  bodyTemplate,
  active,
}: MailTemplate): MailTemplateFormValues {
  return { name, category, type, subjectTemplate, bodyTemplate, active };
}
