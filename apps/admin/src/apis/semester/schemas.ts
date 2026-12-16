import type { components as AdminComponents } from "@ject/api-types/admin";
import type { components } from "@ject/api-types/core";
import { z } from "zod";

type Schemas = components["schemas"];
type AdminSchemas = AdminComponents["schemas"];

const semesterSchema = z.object({
  id: z.number(),
  name: z.string(),
}) satisfies z.ZodType<Schemas["SemesterResponse"]>;

export const semestersSchema = z.object({
  semesterResponses: z.array(semesterSchema),
}) satisfies z.ZodType<Schemas["SemesterResponses"]>;

export const semesterEventTypeSchema = z.enum(["EVENT", "SURVEY"]) satisfies z.ZodType<
  AdminSchemas["SemesterEventType"]
>;

const semesterEventSchema = z.object({
  id: z.number(),
  name: z.string(),
}) satisfies z.ZodType<AdminSchemas["SemesterEventResponse"]>;

export const semesterEventsSchema = z.object({
  type: semesterEventTypeSchema,
  events: z.array(semesterEventSchema),
}) satisfies z.ZodType<AdminSchemas["SemesterEventsResponse"]>;

export type Semester = z.infer<typeof semesterSchema>;
export type SemesterEventType = z.infer<typeof semesterEventTypeSchema>;
export type SemesterEvent = z.infer<typeof semesterEventSchema>;
