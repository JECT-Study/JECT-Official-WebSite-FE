import type { components } from "@ject/api-types/admin";
import { z } from "zod";

type Schemas = components["schemas"];

// 서버에서 사용하지 않는 SUPPORTER는 제외한다.
export const jobFamilySchema = z.enum([
  "PM",
  "PD",
  "FE",
  "BE",
  "APP",
  "OPS",
  "INFRA",
  "BX",
  "ER",
]) satisfies z.ZodType<Schemas["JobFamily"]>;

export type JobFamily = z.infer<typeof jobFamilySchema>;

export const recruitTypeSchema = z.enum(["SEMESTER", "MAKERS", "SUPPORTERS"]) satisfies z.ZodType<
  Schemas["RecruitType"]
>;

export type RecruitType = z.infer<typeof recruitTypeSchema>;
