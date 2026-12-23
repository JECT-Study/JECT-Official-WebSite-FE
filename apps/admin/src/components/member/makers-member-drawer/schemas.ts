import { z } from "zod";

import { careerDetailsSchema, experiencePeriodSchema, regionSchema } from "@/apis/apply/schemas";
import type { CreateMakersMemberRequest, EditMakersMemberRequest } from "@/apis/member/api";
import {
  activityStatusSchema,
  availabilitySchema,
  careerLevelSchema,
  type MakersMemberDetail,
  makersTeamSchema,
  recruitTypeDetailSchema,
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

export const MAX_COMPANY_LENGTH = 30;
export const MAX_EXPERT_TOPICS_LENGTH = 30;
export const MAX_SKILLS_LENGTH = 255;

export const makersMemberFormSchema = z.object({
  name: memberNameSchema,
  phoneNumber: memberPhoneNumberSchema,
  email: memberEmailSchema,
  makersTeam: selectedValue(makersTeamSchema, "소속을 선택해주세요."),
  jobFamily: selectedValue(jobFamilySchema, "포지션을 선택해주세요."),
  recruitTypeDetail: recruitTypeDetailSchema,
  careerDetails: selectedValue(careerDetailsSchema, "현재 신분을 선택해주세요."),
  careerLevel: selectedValue(careerLevelSchema, "경력을 선택해주세요."),
  activityStatus: activityStatusSchema,
  region: regionSchema.nullable(),
  experiencePeriod: experiencePeriodSchema.nullable(),
  interestedDomains: z.array(z.string()),
  mentoringAvailability: availabilitySchema.nullable(),
  projectSupplementAvailability: availabilitySchema.nullable(),
  speakerAvailability: availabilitySchema.nullable(),
  company: z.string().max(MAX_COMPANY_LENGTH, maxLengthMessage(MAX_COMPANY_LENGTH)),
  activityCertNumber: activityCertNumberSchema,
  expertTopics: z
    .string()
    .max(MAX_EXPERT_TOPICS_LENGTH, maxLengthMessage(MAX_EXPERT_TOPICS_LENGTH)),
  skills: z.string().max(MAX_SKILLS_LENGTH, maxLengthMessage(MAX_SKILLS_LENGTH)),
  memo: memoSchema,
});

export type MakersMemberFormValues = z.input<typeof makersMemberFormSchema>;

export const makersMemberCreateFormSchema = makersMemberFormSchema
  .omit({ experiencePeriod: true, interestedDomains: true })
  .extend({
    recruitTypeDetail: selectedValue(recruitTypeDetailSchema, "모집 단위를 선택해주세요."),
    activityStatus: selectedValue(activityStatusSchema, "활동 상태를 선택해주세요."),
  });

export type MakersMemberCreateFormValues = z.input<typeof makersMemberCreateFormSchema>;

export const MAKERS_MEMBER_CREATE_DEFAULT_VALUES: MakersMemberCreateFormValues = {
  name: "",
  phoneNumber: "",
  email: "",
  makersTeam: null,
  jobFamily: null,
  recruitTypeDetail: null,
  careerDetails: null,
  careerLevel: null,
  activityStatus: null,
  region: null,
  mentoringAvailability: null,
  projectSupplementAvailability: null,
  speakerAvailability: null,
  company: "",
  activityCertNumber: "",
  expertTopics: "",
  skills: "",
  memo: "",
};

export function toCreateMakersMemberRequest(
  values: z.output<typeof makersMemberCreateFormSchema>
): CreateMakersMemberRequest {
  return {
    name: values.name,
    phoneNumber: values.phoneNumber,
    email: values.email,
    makersTeam: values.makersTeam,
    jobFamily: values.jobFamily,
    recruitTypeDetail: values.recruitTypeDetail,
    careerDetails: values.careerDetails,
    careerLevel: values.careerLevel,
    activityStatus: values.activityStatus,
    region: values.region ?? undefined,
    mentoringAvailability: values.mentoringAvailability ?? undefined,
    projectSupplementAvailability: values.projectSupplementAvailability ?? undefined,
    speakerAvailability: values.speakerAvailability ?? undefined,
    company: values.company || undefined,
    activityCertNumber: values.activityCertNumber || undefined,
    expertTopics: values.expertTopics || undefined,
    skills: values.skills || undefined,
    memo: values.memo || undefined,
  };
}

export function toMakersMemberFormValues(member: MakersMemberDetail): MakersMemberFormValues {
  return {
    name: member.name ?? "",
    phoneNumber: member.phoneNumber ?? "",
    email: member.email,
    makersTeam: member.makersTeam,
    jobFamily: member.jobFamily,
    recruitTypeDetail: member.recruitTypeDetail,
    careerDetails: member.careerDetails,
    careerLevel: member.careerLevel,
    activityStatus: member.activityStatus,
    region: member.region,
    experiencePeriod: member.experiencePeriod,
    interestedDomains: member.interestedDomains,
    mentoringAvailability: member.mentoringAvailability,
    projectSupplementAvailability: member.projectSupplementAvailability,
    speakerAvailability: member.speakerAvailability,
    company: member.company ?? "",
    activityCertNumber: member.activityCertNumber ?? "",
    expertTopics: member.expertTopics ?? "",
    skills: member.skills ?? "",
    memo: member.memo ?? "",
  };
}

export function toEditMakersMemberRequest(
  values: z.output<typeof makersMemberFormSchema>
): EditMakersMemberRequest {
  return {
    jobFamily: values.jobFamily,
    recruitTypeDetail: values.recruitTypeDetail,
    experiencePeriod: values.experiencePeriod ?? undefined,
    interestedDomains: values.interestedDomains.length > 0 ? values.interestedDomains : undefined,
    name: values.name,
    phoneNumber: values.phoneNumber,
    email: values.email,
    makersTeam: values.makersTeam,
    careerDetails: values.careerDetails,
    careerLevel: values.careerLevel,
    activityStatus: values.activityStatus,
    region: values.region ?? undefined,
    mentoringAvailability: values.mentoringAvailability ?? undefined,
    projectSupplementAvailability: values.projectSupplementAvailability ?? undefined,
    speakerAvailability: values.speakerAvailability ?? undefined,
    company: values.company,
    activityCertNumber: values.activityCertNumber,
    expertTopics: values.expertTopics,
    skills: values.skills,
    memo: values.memo,
  };
}
