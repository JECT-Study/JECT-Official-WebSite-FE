import { localDateTimeSchema } from "@ject/api-client/schemas";
import type { components, operations } from "@ject/api-types/admin";
import { z } from "zod";

import { recruitTypeDetailSchema } from "@/apis/member/schemas";
import { jobFamilySchema, recruitTypeSchema } from "@/apis/schemas";

type Schemas = components["schemas"];

export const mailTemplateCategorySchema = z.enum([
  "GENERAL",
  "CLUB_MEMBER",
  "MAKERS",
  "SUPPORTERS",
]) satisfies z.ZodType<Schemas["MailScenarioCategory"]>;

export type MailTemplateCategory = z.infer<typeof mailTemplateCategorySchema>;

export const mailTemplateTypeSchema = z.enum([
  "FIRST_PASS",
  "FINAL_PASS",
  "STANDBY_PASS",
  "REJECT",
  "ETC",
]) satisfies z.ZodType<Schemas["MailScenarioType"]>;

export type MailTemplateType = z.infer<typeof mailTemplateTypeSchema>;

export const mailTemplateSchema = z.object({
  id: z.number(),
  name: z.string(),
  category: mailTemplateCategorySchema,
  type: mailTemplateTypeSchema,
  subjectTemplate: z.string(),
  bodyTemplate: z.string(),
  active: z.boolean(),
  createdAt: localDateTimeSchema,
}) satisfies z.ZodType<Schemas["MailScenarioResponse"]>;

export type MailTemplate = z.infer<typeof mailTemplateSchema>;

export const mailTemplatePageSchema = z.object({
  content: z.array(mailTemplateSchema),
  size: z.number(),
  hasNext: z.boolean(),
  nextCursor: z.number().nullable(),
  totalCount: z.number(),
}) satisfies z.ZodType<Schemas["CursorPageResponseMailScenarioResponse"]>;

type DeletedMailTemplatesCount =
  operations["deleteScenarios"]["responses"][200]["content"]["*/*"]["data"];

export const deletedMailTemplatesCountSchema =
  z.number() satisfies z.ZodType<DeletedMailTemplatesCount>;

const mailRecruitSchema = z.object({
  recruitId: z.number(),
  title: z.string().nullable(),
  semesterId: z.number().nullable(),
  semesterName: z.string().nullable(),
  jobFamily: jobFamilySchema,
  jobFamilyDescription: z.string(),
  recruitType: recruitTypeSchema,
  recruitTypeDescription: z.string(),
  recruitTypeDetail: recruitTypeDetailSchema,
  recruitTypeDetailDescription: z.string(),
  startDate: localDateTimeSchema,
  endDate: localDateTimeSchema,
  createdAt: localDateTimeSchema,
}) satisfies z.ZodType<Schemas["MailRecruitResponse"]>;

export type MailRecruit = z.infer<typeof mailRecruitSchema>;

export const mailRecruitsSchema = z.array(mailRecruitSchema);
