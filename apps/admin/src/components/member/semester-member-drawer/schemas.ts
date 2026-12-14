import { z } from "zod";

import { careerDetailsSchema, experiencePeriodSchema, regionSchema } from "@/apis/apply/schemas";
import type { EditSemesterMemberRequest } from "@/apis/member/api";
import {
  activityStatusSchema,
  recruitTypeDetailSchema,
  type SemesterMemberDetail,
} from "@/apis/member/schemas";
import { jobFamilySchema } from "@/apis/schemas";

export const MAX_INTERESTED_DOMAINS = 3;
export const MAX_MEMO_LENGTH = 100;

export const MAX_NAME_LENGTH = 20;
export const MAX_EMAIL_LENGTH = 30;
export const MAX_ACTIVITY_CERT_NUMBER_LENGTH = 20;
export const MAX_REVIEW_LENGTH = 255;

function maxLengthMessage(maxLength: number) {
  return `${maxLength}자 이하로 입력해주세요.`;
}

export const semesterMemberFormSchema = z.object({
  jobFamily: jobFamilySchema.nullable(),
  recruitTypeDetail: recruitTypeDetailSchema,
  semesterName: z.string(),
  name: z
    .string()
    .min(1, "이름을 입력해주세요.")
    .max(MAX_NAME_LENGTH, maxLengthMessage(MAX_NAME_LENGTH))
    .regex(/^\S+$/, "공백 없이 입력해주세요."),
  phoneNumber: z.string().regex(/^010\d{8}$/, "올바른 휴대폰 번호를 입력해주세요."),
  email: z
    .string()
    .min(1, "이메일을 입력해주세요.")
    .max(MAX_EMAIL_LENGTH, maxLengthMessage(MAX_EMAIL_LENGTH))
    .pipe(z.email("올바른 형식의 이메일을 입력해주세요.")),
  careerDetails: careerDetailsSchema.nullable().superRefine((careerDetails, ctx) => {
    if (careerDetails === null)
      ctx.addIssue({ code: "custom", message: "구성원 신분을 선택해주세요." });
  }),
  activityStatus: activityStatusSchema,
  region: regionSchema.nullable(),
  experiencePeriod: experiencePeriodSchema.nullable(),
  interestedDomains: z.array(z.string()).max(MAX_INTERESTED_DOMAINS),
  teamId: z.number().nullable(),
  activityCertNumber: z
    .string()
    .max(MAX_ACTIVITY_CERT_NUMBER_LENGTH, maxLengthMessage(MAX_ACTIVITY_CERT_NUMBER_LENGTH)),
  memo: z.string().max(MAX_MEMO_LENGTH, maxLengthMessage(MAX_MEMO_LENGTH)),
  firstReview: z.string().max(MAX_REVIEW_LENGTH, maxLengthMessage(MAX_REVIEW_LENGTH)),
  secondReview: z.string().max(MAX_REVIEW_LENGTH, maxLengthMessage(MAX_REVIEW_LENGTH)),
});

export type SemesterMemberFormValues = z.infer<typeof semesterMemberFormSchema>;

export function createSemesterMemberFormSchema(member: SemesterMemberDetail) {
  return semesterMemberFormSchema.refine(
    ({ interestedDomains }) =>
      member.interestedDomains.length === 0 || interestedDomains.length > 0,
    { message: "관심 도메인을 1개 이상 선택해주세요.", path: ["interestedDomains"] }
  );
}

export function toSemesterMemberFormValues(member: SemesterMemberDetail): SemesterMemberFormValues {
  return {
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
  };
}

export function toEditSemesterMemberRequest(
  values: SemesterMemberFormValues
): EditSemesterMemberRequest {
  return {
    name: values.name,
    phoneNumber: values.phoneNumber,
    email: values.email,
    careerDetails: values.careerDetails ?? undefined,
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
