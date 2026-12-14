import { z } from "zod";

import { careerDetailsSchema, experiencePeriodSchema, regionSchema } from "@/apis/apply/schemas";
import {
  activityStatusSchema,
  recruitTypeDetailSchema,
  type SemesterMemberDetail,
} from "@/apis/member/schemas";
import { jobFamilySchema } from "@/apis/schemas";

export const MAX_INTERESTED_DOMAINS = 3;
export const MAX_MEMO_LENGTH = 100;

export const semesterMemberFormSchema = z.object({
  jobFamily: jobFamilySchema.nullable(),
  recruitTypeDetail: recruitTypeDetailSchema,
  semesterName: z.string(),
  name: z.string(),
  phoneNumber: z.string(),
  email: z.string(),
  careerDetails: careerDetailsSchema.nullable(),
  activityStatus: activityStatusSchema,
  region: regionSchema.nullable(),
  experiencePeriod: experiencePeriodSchema.nullable(),
  interestedDomains: z.array(z.string()),
  teamId: z.number().nullable(),
  activityCertNumber: z.string(),
  memo: z.string(),
  firstReview: z.string(),
  secondReview: z.string(),
});

export type SemesterMemberFormValues = z.infer<typeof semesterMemberFormSchema>;

export const toSemesterMemberFormValues = (
  member: SemesterMemberDetail
): SemesterMemberFormValues => ({
  jobFamily: member.jobFamily,
  recruitTypeDetail: member.recruitTypeDetail,
  semesterName: member.semester.semesterName,
  name: member.name ?? "",
  phoneNumber: member.phoneNumber ?? "",
  email: member.email,
  careerDetails: member.careerDetails,
  activityStatus: member.activityStatus,
  region: member.region,
  experiencePeriod: member.experiencePeriod,
  interestedDomains: member.interestedDomains,
  teamId: member.team?.teamId ?? null,
  activityCertNumber: member.activityCertNumber ?? "",
  memo: member.memo ?? "",
  firstReview: member.firstReview ?? "",
  secondReview: member.secondReview ?? "",
});
