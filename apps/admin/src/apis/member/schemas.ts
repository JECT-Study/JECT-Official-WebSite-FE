import type { components, operations } from "@ject/api-types/admin";
import { z } from "zod";

import { careerDetailsSchema, experiencePeriodSchema, regionSchema } from "@/apis/apply/schemas";
import { jobFamilySchema } from "@/apis/schemas";

type Schemas = components["schemas"];

export const activityStatusSchema = z.enum([
  "ACTIVE",
  "COMPLETED",
  "WITHDRAWN",
  "ENDED",
  "DROPOUT",
]) satisfies z.ZodType<Schemas["ActivityStatus"]>;

export const recruitTypeDetailSchema = z.enum(["REGULAR", "NEW", "REFILL"]) satisfies z.ZodType<
  Schemas["RecruitTypeDetail"]
>;

export const makersTeamSchema = z.enum(["TEAM_1", "TEAM_2"]) satisfies z.ZodType<
  Schemas["MakersTeam"]
>;

export const availabilitySchema = z.enum([
  "UNAVAILABLE",
  "CONSIDER_LATER",
  "AVAILABLE_BY_TOPIC",
  "HIGHLY_AVAILABLE",
]) satisfies z.ZodType<Schemas["Availability"]>;

export const careerLevelSchema = z.enum([
  "UNDER_1_YEAR",
  "JUNIOR",
  "MIDDLE",
  "SENIOR",
]) satisfies z.ZodType<Schemas["CareerLevel"]>;

const participationStatusSchema = z.enum([
  "ATTENDED",
  "ABSENT",
  "PARTICIPATED",
  "NOT_PARTICIPATED",
]) satisfies z.ZodType<Schemas["ParticipationStatus"]>;

const semesterMemberSchema = z.object({
  memberActivityId: z.number(),
  name: z.string().nullable(),
  jobFamily: jobFamilySchema.nullable(),
  phoneNumber: z.string().nullable(),
  careerDetails: careerDetailsSchema.nullable(),
  experiencePeriod: experiencePeriodSchema.nullable(),
  activityStatus: activityStatusSchema,
  memo: z.string().nullable(),
}) satisfies z.ZodType<Schemas["SearchMemberSemesterResponse"]>;

const makersMemberSchema = z.object({
  memberActivityId: z.number(),
  name: z.string().nullable(),
  email: z.string(),
  phoneNumber: z.string().nullable(),
  jobFamily: jobFamilySchema.nullable(),
  makersTeam: makersTeamSchema.nullable(),
  recruitTypeDetail: recruitTypeDetailSchema,
  activityStatus: activityStatusSchema,
  memo: z.string().nullable(),
}) satisfies z.ZodType<Schemas["MemberMakersListResponse"]>;

const supportersMemberSchema = z.object({
  memberActivityId: z.number(),
  name: z.string().nullable(),
  phoneNumber: z.string().nullable(),
  jobFamily: jobFamilySchema.nullable(),
  recruitTypeDetail: recruitTypeDetailSchema,
  activityStatus: activityStatusSchema,
  memo: z.string().nullable(),
}) satisfies z.ZodType<Schemas["MemberSupportersListResponse"]>;

function createMemberPageSchema<TMember extends z.ZodType>(memberSchema: TMember) {
  return z.object({
    content: z.array(memberSchema),
    size: z.number(),
    hasNext: z.boolean(),
    nextCursor: z.number().nullable(),
    totalCount: z.number(),
  });
}

export const semesterMemberPageSchema = createMemberPageSchema(
  semesterMemberSchema
) satisfies z.ZodType<Schemas["CursorPageResponseSearchMemberSemesterResponse"]>;

export const makersMemberPageSchema = createMemberPageSchema(
  makersMemberSchema
) satisfies z.ZodType<Schemas["CursorPageResponseMemberMakersListResponse"]>;

export const supportersMemberPageSchema = createMemberPageSchema(
  supportersMemberSchema
) satisfies z.ZodType<Schemas["CursorPageResponseMemberSupportersListResponse"]>;

const teamSchema = z.object({
  teamId: z.number(),
  teamName: z.string(),
}) satisfies z.ZodType<Schemas["TeamResponse"]>;

type Teams = operations["getTeams"]["responses"][200]["content"]["*/*"]["data"];

export const teamsSchema = z.array(teamSchema) satisfies z.ZodType<Teams>;

type DeletedMembersCount =
  operations["deleteAdminMemberSemesterList"]["responses"][200]["content"]["*/*"]["data"];

export const deletedMembersCountSchema = z.number() satisfies z.ZodType<DeletedMembersCount>;

const eventParticipationSchema = z.object({
  semesterEventId: z.number(),
  name: z.string(),
  participationStatus: participationStatusSchema.nullable(),
}) satisfies z.ZodType<Schemas["EventParticipationResponse"]>;

export const semesterMemberDetailSchema = z.object({
  memberActivityId: z.number(),
  name: z.string().nullable(),
  email: z.string(),
  phoneNumber: z.string().nullable(),
  region: regionSchema.nullable(),
  interestedDomains: z.array(z.string()),
  jobFamily: jobFamilySchema.nullable(),
  recruitTypeDetail: recruitTypeDetailSchema,
  careerDetails: careerDetailsSchema.nullable(),
  activityStatus: activityStatusSchema,
  experiencePeriod: experiencePeriodSchema.nullable(),
  memo: z.string().nullable(),
  semester: z.object({ semesterId: z.number(), semesterName: z.string() }),
  team: teamSchema.nullable(),
  activityCertNumber: z.string().nullable(),
  firstReview: z.string().nullable(),
  secondReview: z.string().nullable(),
  events: z.array(eventParticipationSchema),
  surveys: z.array(eventParticipationSchema),
}) satisfies z.ZodType<Schemas["MemberSemesterResponse"]>;

export const makersMemberDetailSchema = z.object({
  memberActivityId: z.number(),
  name: z.string().nullable(),
  email: z.string(),
  phoneNumber: z.string().nullable(),
  jobFamily: jobFamilySchema.nullable(),
  careerDetails: careerDetailsSchema.nullable(),
  makersTeam: makersTeamSchema.nullable(),
  recruitTypeDetail: recruitTypeDetailSchema,
  region: regionSchema.nullable(),
  interestedDomains: z.array(z.string()),
  experiencePeriod: experiencePeriodSchema.nullable(),
  mentoringAvailability: availabilitySchema.nullable(),
  projectSupplementAvailability: availabilitySchema.nullable(),
  speakerAvailability: availabilitySchema.nullable(),
  careerLevel: careerLevelSchema.nullable(),
  activityStatus: activityStatusSchema,
  skills: z.string().nullable(),
  company: z.string().nullable(),
  expertTopics: z.string().nullable(),
  activityCertNumber: z.string().nullable(),
  memo: z.string().nullable(),
}) satisfies z.ZodType<Schemas["MemberMakersDetailResponse"]>;

export const supportersMemberDetailSchema = z.object({
  memberActivityId: z.number(),
  name: z.string().nullable(),
  phoneNumber: z.string().nullable(),
  email: z.string(),
  memberType: z.enum(["SEMESTER", "MAKERS", "SUPPORTERS"]),
  jobFamily: jobFamilySchema.nullable(),
  recruitTypeDetail: recruitTypeDetailSchema,
  activityStatus: activityStatusSchema,
  startDate: z.string().nullable(),
  endDate: z.string().nullable(),
  activityCertNumber: z.string().nullable(),
  memo: z.string().nullable(),
}) satisfies z.ZodType<Schemas["MemberSupportersDetailResponse"]>;

export type ActivityStatus = z.infer<typeof activityStatusSchema>;
export type Availability = z.infer<typeof availabilitySchema>;
export type CareerLevel = z.infer<typeof careerLevelSchema>;
export type ParticipationStatus = z.infer<typeof participationStatusSchema>;
export type RecruitTypeDetail = z.infer<typeof recruitTypeDetailSchema>;
export type MakersTeam = z.infer<typeof makersTeamSchema>;
export type SemesterMember = z.infer<typeof semesterMemberSchema>;
export type MakersMember = z.infer<typeof makersMemberSchema>;
export type SupportersMember = z.infer<typeof supportersMemberSchema>;
export type Team = z.infer<typeof teamSchema>;
export type SemesterMemberDetail = z.infer<typeof semesterMemberDetailSchema>;
export type MakersMemberDetail = z.infer<typeof makersMemberDetailSchema>;
export type SupportersMemberDetail = z.infer<typeof supportersMemberDetailSchema>;
export type EventParticipation = z.infer<typeof eventParticipationSchema>;
