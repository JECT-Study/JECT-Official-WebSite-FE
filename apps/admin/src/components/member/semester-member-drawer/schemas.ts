import { z } from "zod";

import { careerDetailsSchema, experiencePeriodSchema, regionSchema } from "@/apis/apply/schemas";
import type { CreateSemesterMemberRequest, EditSemesterMemberRequest } from "@/apis/member/api";
import {
  activityStatusSchema,
  recruitTypeDetailSchema,
  type SemesterMemberDetail,
} from "@/apis/member/schemas";
import { jobFamilySchema } from "@/apis/schemas";
import {
  activityCertNumberSchema,
  maxLengthMessage,
  memberEmailSchema,
  memberNameSchema,
  memberPhoneNumberSchema,
  memoSchema,
  selectedValue,
} from "@/components/member/member-fields/schemas";

export const MAX_INTERESTED_DOMAINS = 3;
export const MAX_REVIEW_LENGTH = 255;

export const semesterMemberFormSchema = z.object({
  jobFamily: selectedValue(jobFamilySchema, "포지션을 선택해주세요."),
  recruitTypeDetail: recruitTypeDetailSchema,
  semesterId: z.number(),
  semesterName: z.string(),
  name: memberNameSchema,
  phoneNumber: memberPhoneNumberSchema,
  email: memberEmailSchema,
  careerDetails: selectedValue(careerDetailsSchema, "구성원 신분을 선택해주세요."),
  activityStatus: activityStatusSchema,
  region: regionSchema.nullable(),
  experiencePeriod: experiencePeriodSchema.nullable(),
  interestedDomains: z.array(z.string()).max(MAX_INTERESTED_DOMAINS),
  teamId: z.number().nullable(),
  activityCertNumber: activityCertNumberSchema,
  memo: memoSchema,
  firstReview: z.string().max(MAX_REVIEW_LENGTH, maxLengthMessage(MAX_REVIEW_LENGTH)),
  secondReview: z.string().max(MAX_REVIEW_LENGTH, maxLengthMessage(MAX_REVIEW_LENGTH)),
});

export type SemesterMemberFormValues = z.input<typeof semesterMemberFormSchema>;

export function createSemesterMemberFormSchema(member: SemesterMemberDetail) {
  return semesterMemberFormSchema.refine(
    ({ interestedDomains }) =>
      member.interestedDomains.length === 0 || interestedDomains.length > 0,
    { message: "관심 도메인을 1개 이상 선택해주세요.", path: ["interestedDomains"] }
  );
}

export const semesterMemberCreateFormSchema = semesterMemberFormSchema
  .omit({ semesterName: true, activityCertNumber: true, firstReview: true, secondReview: true })
  .extend({
    recruitTypeDetail: selectedValue(recruitTypeDetailSchema, "모집 단위를 선택해주세요."),
    semesterId: selectedValue(z.number(), "기수를 선택해주세요."),
    activityStatus: selectedValue(activityStatusSchema, "활동 상태를 선택해주세요."),
  });

export type SemesterMemberCreateFormValues = z.input<typeof semesterMemberCreateFormSchema>;

export const SEMESTER_MEMBER_CREATE_DEFAULT_VALUES: SemesterMemberCreateFormValues = {
  jobFamily: null,
  recruitTypeDetail: null,
  semesterId: null,
  name: "",
  phoneNumber: "",
  email: "",
  careerDetails: null,
  activityStatus: null,
  region: null,
  experiencePeriod: null,
  interestedDomains: [],
  teamId: null,
  memo: "",
};

export function toCreateSemesterMemberRequest(
  values: z.output<typeof semesterMemberCreateFormSchema>
): CreateSemesterMemberRequest {
  return {
    jobFamily: values.jobFamily,
    recruitTypeDetail: values.recruitTypeDetail,
    semesterId: values.semesterId,
    name: values.name,
    phoneNumber: values.phoneNumber,
    email: values.email,
    careerDetails: values.careerDetails,
    activityStatus: values.activityStatus,
    region: values.region ?? undefined,
    experiencePeriod: values.experiencePeriod ?? undefined,
    interestedDomains: values.interestedDomains.length > 0 ? values.interestedDomains : undefined,
    teamId: values.teamId ?? undefined,
    memo: values.memo || undefined,
  };
}

export function toSemesterMemberFormValues(member: SemesterMemberDetail): SemesterMemberFormValues {
  return {
    jobFamily: member.jobFamily,
    recruitTypeDetail: member.recruitTypeDetail,
    semesterId: member.semester.semesterId,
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
  };
}

export function toEditSemesterMemberRequest(
  values: z.output<typeof semesterMemberFormSchema>
): EditSemesterMemberRequest {
  return {
    jobFamily: values.jobFamily,
    recruitTypeDetail: values.recruitTypeDetail,
    semesterId: values.semesterId,
    name: values.name,
    phoneNumber: values.phoneNumber,
    email: values.email,
    careerDetails: values.careerDetails,
    activityStatus: values.activityStatus,
    region: values.region ?? undefined,
    experiencePeriod: values.experiencePeriod ?? undefined,
    interestedDomains: values.interestedDomains.length > 0 ? values.interestedDomains : undefined,
    teamId: values.teamId ?? undefined,
    activityCertNumber: values.activityCertNumber,
    memo: values.memo,
    firstReview: values.firstReview,
    secondReview: values.secondReview,
  };
}
